import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import {
  checkRefs,
  checkSources,
  classifyFailure,
  htmlToText,
  normalizeText,
  parseArgs,
  renderSourcesMarkdown,
  resolveDefaultSourcesFile,
  validateSourcesDoc,
} from "./check-sources.mjs";

const execFileAsync = promisify(execFile);
const scriptPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "check-sources.mjs");

function startTestServer() {
  const requests = [];
  const server = http.createServer((req, res) => {
    requests.push({
      url: req.url,
      accept: req.headers.accept ?? "",
      acceptLanguage: req.headers["accept-language"] ?? "",
    });

    if (req.url === "/verified-html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        "<html><head><style>.x{color:red}</style><script>var ignore='nope';</script></head>" +
          "<body><h1>Guide</h1><p>Always run &ldquo;deterministic&rdquo; checks &amp; verify outputs across every stage of your workflow so changes never drift silently.</p></body></html>"
      );
      return;
    }
    if (req.url === "/drifted-text") {
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
      res.end("This page was updated and no longer contains the old sentence.");
      return;
    }
    if (req.url === "/forbidden") {
      res.writeHead(403, { "content-type": "text/plain" });
      res.end("Forbidden by egress proxy");
      return;
    }
    if (req.url === "/spa-shell") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        '<!doctype html><html><head><title>App</title></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>'
      );
      return;
    }
    if (req.url === "/llms.txt") {
      if ((req.headers.accept ?? "").includes("text/markdown")) {
        res.writeHead(404, { "content-type": "text/plain" });
        res.end("Not Found (.txt.md redirect trap)");
        return;
      }
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
      res.end("# Docs Sitemap\n- /guide.md\n");
      return;
    }
    if (req.url === "/fake-llms.txt") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        '<!doctype html><html><body><div id="app">Loading</div><script src="/main.js"></script></body></html>'
      );
      return;
    }
    if (req.url === "/markdown-capable") {
      if ((req.headers.accept ?? "").includes("text/markdown")) {
        res.writeHead(200, { "content-type": "text/markdown; charset=utf-8" });
        res.end("# API Reference\n\nRate limit is 100 requests per second per workspace.\n");
        return;
      }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(
        '<!doctype html><html><body><div id="root"></div><script src="/docs-app.js"></script></body></html>'
      );
      return;
    }
    if (req.url === "/redirect-same-host") {
      res.writeHead(302, { location: "/verified-html" });
      res.end();
      return;
    }
    if (req.url === "/localized-docs") {
      const lang = String(req.headers["accept-language"] ?? "").toLowerCase();
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      if (lang.startsWith("en")) {
        res.end(
          "<html><body><p>Supported versions are updated within the vendor support window after upstream GA.</p></body></html>"
        );
      } else {
        res.end("<html><body><p>Versiones compatibles actualizadas tras el lanzamiento.</p></body></html>");
      }
      return;
    }
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not Found");
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${address.port}`,
        requests,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

describe("text normalization & validation", () => {
  it("strips scripts, styles, tags, and normalizes entities and quotes", () => {
    const html = "<script>secret()</script><p>Don&rsquo;t&nbsp;guess &amp; check.</p>";
    assert.equal(normalizeText(htmlToText(html)), "don't guess & check.");
  });

  it("validates a well-formed sources document", () => {
    const errors = validateSourcesDoc({
      version: 1,
      sources: [
        {
          id: "S-01",
          title: "Primary Spec",
          url: "https://example.com/spec",
          supports: "Supports core invariant",
          quotes: ["exact phrase"],
        },
      ],
    });
    assert.deepEqual(errors, []);
  });

  it("rejects duplicate IDs, bad protocols, and empty quotes", () => {
    const errors = validateSourcesDoc({
      sources: [
        { id: "S-01", title: "A", url: "ftp://example.com", supports: "x", quotes: [] },
        { id: "S-01", title: "", url: "not-a-url", supports: "y", quotes: [""] },
      ],
    });
    assert.ok(errors.some((e) => e.includes("http or https")));
    assert.ok(errors.some((e) => e.includes("duplicated")));
    assert.ok(errors.some((e) => e.includes("non-empty array")));
    assert.ok(errors.some((e) => e.includes("not a valid URL")));
  });

  it("classifies egress/network blocks vs HTTP failures", () => {
    assert.equal(classifyFailure(403, "HTTP 403"), "blocked");
    assert.equal(classifyFailure(407, "HTTP 407"), "blocked");
    assert.equal(classifyFailure(0, "TypeError: fetch failed (ENOTFOUND docs.example.com)"), "blocked");
    assert.equal(classifyFailure(404, "HTTP 404"), "unreachable");
    assert.equal(classifyFailure(500, "HTTP 500"), "unreachable");
  });
});

describe("checkSources behavior", () => {
  it("verifies HTML quotes, detects drift, flags blocked/unreachable, and supports --only", async () => {
    const srv = await startTestServer();
    try {
      const doc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Verified HTML",
            url: `${srv.baseUrl}/verified-html`,
            supports: "HTML quote match",
            quotes: ['Always run "deterministic" checks & verify outputs'],
          },
          {
            id: "S-02",
            title: "Drifted Text",
            url: `${srv.baseUrl}/drifted-text`,
            supports: "Missing quote",
            quotes: ["legacy guarantee that moved"],
          },
          {
            id: "S-03",
            title: "Blocked Host",
            url: `${srv.baseUrl}/forbidden`,
            supports: "Blocked egress",
            quotes: ["anything"],
          },
          {
            id: "S-04",
            title: "Missing Page",
            url: `${srv.baseUrl}/missing`,
            supports: "404 page",
            quotes: ["anything"],
          },
        ],
      };

      const full = await checkSources(doc, { today: "2026-12-08", retryDelayMs: 0 });
      assert.equal(full.ok, false);
      assert.deepEqual(full.summary, {
        total: 4,
        verified: 1,
        changed: 1,
        blocked: 1,
        unreachable: 1,
        offline: 0,
        stale: 0,
      });
      assert.equal(full.results[0].status, "verified");
      assert.equal(full.results[1].status, "changed");
      assert.equal(full.results[2].status, "blocked");
      assert.equal(full.results[2].pasteBackNeeded, true);
      assert.equal(full.results[3].status, "unreachable");
      assert.equal(doc.sources[0].verified, "2026-12-08");

      const subset = await checkSources(doc, { only: ["S-01"], today: "2026-12-08", retryDelayMs: 0 });
      assert.equal(subset.ok, true);
      assert.equal(subset.summary.total, 1);
      assert.equal(subset.summary.verified, 1);
    } finally {
      await srv.close();
    }
  });

  it("handles mocked DNS/egress failure as blocked with pasteBackNeeded", async () => {
    const doc = {
      version: 1,
      sources: [
        {
          id: "S-01",
          title: "Restricted Host",
          url: "https://blocked.example.invalid/docs",
          supports: "Egress restriction test",
          quotes: ["expected quote"],
        },
      ],
    };

    const report = await checkSources(doc, {
      today: "2026-12-08",
      retries: 1,
      retryDelayMs: 0,
      fetchImpl: async () => {
        const err = new TypeError("fetch failed");
        err.cause = Object.assign(new Error("getaddrinfo ENOTFOUND blocked.example.invalid"), {
          code: "ENOTFOUND",
        });
        throw err;
      },
    });

    assert.equal(report.ok, false);
    assert.equal(report.results[0].status, "blocked");
    assert.equal(report.results[0].pasteBackNeeded, true);
  });

  it("supports --offline schema validation without network calls", async () => {
    const doc = {
      version: 1,
      sources: [
        {
          id: "S-01",
          title: "Offline Check",
          url: "https://example.com/offline",
          supports: "Offline schema validation",
          quotes: ["quote"],
          status: "verified",
        },
      ],
    };

    let fetchCalled = false;
    const report = await checkSources(doc, {
      offline: true,
      fetchImpl: async () => {
        fetchCalled = true;
        throw new Error("should not call fetch");
      },
    });

    assert.equal(fetchCalled, false);
    assert.equal(report.ok, true);
    assert.equal(report.summary.offline, 1);
    assert.equal(report.results[0].status, "offline");
  });

  it("emits warning-only diagnostic on cross-host redirect and passes when quotes match", async () => {
    const doc = {
      version: 1,
      sources: [
        {
          id: "S-01",
          title: "Canonical Docs",
          url: "https://old.example.com/docs/guide",
          supports: "Canonical redirect check",
          quotes: ["canonical quote from new host"],
        },
      ],
    };

    const report = await checkSources(doc, {
      today: "2026-12-09",
      retries: 1,
      retryDelayMs: 0,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        redirected: true,
        url: "https://docs.canonical.example/guide",
        headers: new Headers({ "content-type": "text/html; charset=utf-8" }),
        text: async () =>
          `<html><body><p>${"Documentation body text ".repeat(10)}canonical quote from new host.</p></body></html>`,
      }),
    });

    assert.equal(report.ok, true);
    assert.equal(report.results[0].status, "verified");
    assert.equal(report.results[0].finalUrl, "https://docs.canonical.example/guide");
    assert.equal(doc.sources[0].finalUrl, "https://docs.canonical.example/guide");
    assert.ok(
      report.results[0].warnings.some((w) => /redirected to different host/i.test(w)),
      "expected cross-host redirect warning"
    );
  });

  it("records finalUrl on same-host redirect without cross-host warning", async () => {
    const srv = await startTestServer();
    try {
      const doc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Same-host redirect",
            url: `${srv.baseUrl}/redirect-same-host`,
            supports: "Same-host redirect",
            quotes: ['Always run "deterministic" checks'],
          },
        ],
      };

      const report = await checkSources(doc, { today: "2026-12-09", retryDelayMs: 0 });
      assert.equal(report.ok, true);
      assert.equal(report.results[0].status, "verified");
      assert.equal(report.results[0].finalUrl, `${srv.baseUrl}/verified-html`);
      assert.equal(report.results[0].warnings.length, 0);
    } finally {
      await srv.close();
    }
  });

  it("flags SPA 200-HTML shells and HTML returned for .txt/.md/.json URLs", async () => {
    const srv = await startTestServer();
    try {
      const doc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "SPA Docs",
            url: `${srv.baseUrl}/spa-shell`,
            supports: "SPA shell detection",
            quotes: ["Real documentation paragraph"],
          },
          {
            id: "S-02",
            title: "Fake llms.txt",
            url: `${srv.baseUrl}/fake-llms.txt`,
            supports: "Content-type mismatch detection",
            quotes: ["# Real Sitemap"],
          },
        ],
      };

      const report = await checkSources(doc, { today: "2026-12-09", retryDelayMs: 0 });
      assert.equal(report.ok, false);
      assert.equal(report.results[0].status, "changed");
      assert.match(report.results[0].diagnostic ?? "", /possible SPA shell or JS-rendered page/i);
      assert.equal(report.results[1].status, "changed");
      assert.match(report.results[1].diagnostic ?? "", /content-type mismatch/i);
      assert.match(report.results[1].diagnostic ?? "", /possible SPA shell or JS-rendered page/i);
    } finally {
      await srv.close();
    }
  });

  it("retries HTML pages with Accept: text/markdown on quote miss without breaking .txt URLs", async () => {
    const srv = await startTestServer();
    try {
      const doc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Markdown-capable Docs",
            url: `${srv.baseUrl}/markdown-capable`,
            supports: "Markdown retry recovery",
            quotes: ["Rate limit is 100 requests per second per workspace."],
          },
          {
            id: "S-02",
            title: "Plain llms.txt",
            url: `${srv.baseUrl}/llms.txt`,
            supports: "No markdown retry on .txt",
            quotes: ["missing quote in llms.txt"],
          },
        ],
      };

      const report = await checkSources(doc, { today: "2026-12-09", retryDelayMs: 0 });
      assert.equal(report.results[0].status, "verified");
      assert.equal(report.results[0].diagnostic, null);
      assert.equal(report.results[1].status, "changed");

      const mdReqs = srv.requests.filter((r) => r.url === "/markdown-capable");
      assert.equal(mdReqs.length, 2);
      assert.doesNotMatch(mdReqs[0].accept, /text\/markdown/i);
      assert.match(mdReqs[1].accept, /text\/markdown/i);

      const txtReqs = srv.requests.filter((r) => r.url === "/llms.txt");
      assert.equal(txtReqs.length, 1);
      assert.doesNotMatch(txtReqs[0].accept, /text\/markdown/i);
    } finally {
      await srv.close();
    }
  });

  it("sends Accept-Language: en-US,en;q=0.9 on fetches without mutating user URLs", async () => {
    const srv = await startTestServer();
    try {
      const url = `${srv.baseUrl}/localized-docs`;
      const doc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Geo-localized Docs",
            url,
            supports: "English locale header",
            quotes: ["Supported versions are updated within the vendor support window after upstream GA."],
          },
        ],
      };

      const report = await checkSources(doc, { today: "2026-12-10", retryDelayMs: 0 });
      assert.equal(report.ok, true);
      assert.equal(report.results[0].status, "verified");
      assert.equal(doc.sources[0].url, url);

      const reqs = srv.requests.filter((r) => r.url === "/localized-docs");
      assert.equal(reqs.length, 1);
      assert.equal(reqs[0].acceptLanguage, "en-US,en;q=0.9");
    } finally {
      await srv.close();
    }
  });

  it("flags aged verified sources as stale when --max-age is exceeded (online and offline)", async () => {
    const srv = await startTestServer();
    try {
      const onlineDoc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Old Verified Source",
            url: `${srv.baseUrl}/verified-html`,
            supports: "Stale check",
            quotes: ['Always run "deterministic" checks'],
            verifiedAt: "2026-10-01T12:00:00Z",
            status: "verified",
          },
          {
            id: "S-02",
            title: "Fresh Verified Source",
            url: `${srv.baseUrl}/verified-html`,
            supports: "Fresh check",
            quotes: ['Always run "deterministic" checks'],
            verified: "2026-12-01",
            status: "verified",
          },
        ],
      };

      const onlineReport = await checkSources(onlineDoc, {
        today: "2026-12-09",
        maxAgeDays: 30,
        retryDelayMs: 0,
      });
      assert.equal(onlineReport.ok, true);
      assert.equal(onlineReport.summary.stale, 1);
      assert.equal(onlineReport.results[0].stale, true);
      assert.ok(onlineReport.results[0].ageDays > 30);
      assert.ok(onlineReport.results[0].warnings.some((w) => /stale/i.test(w)));
      assert.equal(onlineReport.results[1].stale, false);

      const offlineDoc = {
        version: 1,
        sources: [
          {
            id: "S-01",
            title: "Old Fetched Source",
            url: "https://example.com/old",
            supports: "Offline stale check",
            quotes: ["q"],
            fetchedAt: "2026-10-15",
            status: "verified",
          },
          {
            id: "S-02",
            title: "Unverified Old Source",
            url: "https://example.com/blocked",
            supports: "Blocked is not flagged stale",
            quotes: ["q"],
            fetchedAt: "2026-10-15",
            status: "blocked",
          },
        ],
      };

      const offlineReport = await checkSources(offlineDoc, {
        offline: true,
        today: "2026-12-09",
        maxAgeDays: 30,
      });
      assert.equal(offlineReport.ok, true);
      assert.equal(offlineReport.summary.stale, 1);
      assert.equal(offlineReport.results[0].stale, true);
      assert.equal(offlineReport.results[1].stale, false);
    } finally {
      await srv.close();
    }
  });

  it("renders clean markdown summary without plugin plumbing", () => {
    const md = renderSourcesMarkdown({
      sources: [
        {
          id: "S-01",
          title: "Official Doc",
          url: "https://example.com/doc",
          supports: "Core fact",
          status: "verified",
          verified: "2026-12-08",
        },
      ],
    });
    assert.match(md, /^# Research Sources\n\n\| ID \| Primary Source \| Supports \| Status \|/);
    assert.match(md, /\| S-01 \| \[Official Doc\]\(https:\/\/example\.com\/doc\) \| Core fact \| Verified \(2026-12-08\) \|/);
    assert.doesNotMatch(md, /CURSOR_PLUGIN_ROOT/);
    assert.doesNotMatch(md, /\/cursor\/stores\/self/);
    assert.doesNotMatch(md, /check-sources\.mjs/);
    assert.doesNotMatch(md, /```/);
  });
});

describe("checkRefs citation verification", () => {
  it("passes clean implicit-verified citations and explicitly labeled non-verified exceptions", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "check-refs-ok-"));
    try {
      await mkdir(path.join(tmpDir, "nested"));
      await writeFile(
        path.join(tmpDir, "findings.md"),
        [
          "# Findings",
          "- Rate limit is 100 req/s ([S-01]).",
          "- **[Verified]** Legacy explicit badge on verified source ([S-01]).",
          "- **[Unverified / Blocked (offline)]** Needs to be verified: check [S-02].",
          "- [Changed] Quote drifted since last check ([S-03]).",
          "- [Unverified] Pending confirmation ([S-04]).",
          "- [Synthetic / Local Only] Benchmarked locally ([S-05]).",
          "- [Stale] Aged citation ([S-06]).",
          "- [Conflicting] Primary doc ([S-01]) disagrees with drifted page ([S-03]).",
          "- [Inferred] Derived limit from [S-04].",
          "- [Blocked] Host denied egress ([S-02]).",
          "```markdown",
          "- Example template citation [S-99] inside fenced block is ignored.",
          "```",
        ].join("\n"),
        "utf8"
      );
      await writeFile(
        path.join(tmpDir, "nested", "plan.md"),
        "| Item | Ref |\n|---|---|\n| Limit | [S-01] |\n| Fallback | Unverified | [S-04] |\n",
        "utf8"
      );
      await writeFile(
        path.join(tmpDir, "sources.md"),
        "| S-01 | [Doc](https://example.com) | ignores [S-99] in generated index | Verified (2026-12-09) |\n",
        "utf8"
      );

      const doc = {
        version: 1,
        sources: [
          { id: "S-01", title: "A", url: "https://example.com/a", supports: "a", quotes: ["a"], status: "verified" },
          { id: "S-02", title: "B", url: "https://example.com/b", supports: "b", quotes: ["b"], status: "blocked" },
          { id: "S-03", title: "C", url: "https://example.com/c", supports: "c", quotes: ["c"], status: "changed" },
          { id: "S-04", title: "D", url: "https://example.com/d", supports: "d", quotes: ["d"], status: "unverified" },
          { id: "S-05", title: "E", url: "https://example.com/e", supports: "e", quotes: ["e"], status: "unreachable" },
          { id: "S-06", title: "F", url: "https://example.com/f", supports: "f", quotes: ["f"], status: "stale" },
        ],
      };

      const refs = await checkRefs(doc, tmpDir);
      assert.equal(refs.ok, true);
      assert.equal(refs.filesScanned, 2);
      assert.equal(refs.citationsChecked, 13);
      assert.deepEqual(refs.issues, []);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("flags silent non-verified citations, explicit Verified mismatches, and dangling IDs", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "check-refs-bad-"));
    const mdFile = path.join(tmpDir, "findings.md");
    try {
      await writeFile(
        mdFile,
        [
          "# Findings",
          "- Claim citing missing source ([S-99]).",
          "- **[Verified]** Claim citing drifted source ([S-02]).",
          "- **[Verified (2026-12-09)]** [Unverified] Conflicting badges on blocked source ([S-03]).",
          "| Check | Verified | [S-03] |",
          "- Silent unlabeled citation to drifted source ([S-02]).",
          "- The API was changed in v3 without an exception badge ([S-02]).",
          "- Requests are blocked at 100/s without an exception badge ([S-03]).",
          "- Unlabeled citation to unreachable source ([S-04]).",
          "- Unlabeled citation to unverified source ([S-05]).",
          "- Stale cache entries expire after 60s without an exception badge ([S-06]).",
        ].join("\n"),
        "utf8"
      );

      const doc = {
        version: 1,
        sources: [
          { id: "S-01", title: "A", url: "https://example.com/a", supports: "a", quotes: ["a"], status: "verified" },
          { id: "S-02", title: "B", url: "https://example.com/b", supports: "b", quotes: ["b"], status: "changed" },
          { id: "S-03", title: "C", url: "https://example.com/c", supports: "c", quotes: ["c"], status: "blocked" },
          { id: "S-04", title: "D", url: "https://example.com/d", supports: "d", quotes: ["d"], status: "unreachable" },
          { id: "S-05", title: "E", url: "https://example.com/e", supports: "e", quotes: ["e"], status: "unverified" },
          { id: "S-06", title: "F", url: "https://example.com/f", supports: "f", quotes: ["f"], status: "stale" },
        ],
      };

      const refs = await checkRefs(doc, mdFile);
      assert.equal(refs.ok, false);
      assert.equal(refs.issues.length, 10);
      assert.equal(refs.issues[0].type, "dangling");
      assert.equal(refs.issues[0].id, "S-99");
      assert.equal(refs.issues[1].type, "status_mismatch");
      assert.equal(refs.issues[1].id, "S-02");
      assert.match(refs.issues[1].reason, /Line labeled Verified/);
      assert.equal(refs.issues[2].type, "status_mismatch");
      assert.equal(refs.issues[2].id, "S-03");
      assert.match(refs.issues[2].reason, /Line labeled Verified/);
      assert.equal(refs.issues[3].type, "status_mismatch");
      assert.equal(refs.issues[3].id, "S-03");
      for (const issue of refs.issues.slice(4)) {
        assert.equal(issue.type, "status_mismatch");
        assert.match(issue.reason, /implies Verified by default/i);
      }
      assert.deepEqual(
        refs.issues.slice(4).map((i) => i.id),
        ["S-02", "S-02", "S-03", "S-04", "S-05", "S-06"]
      );
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("CLI end-to-end exit codes, --write, --check-refs, and --max-age", () => {
  it("exits 0 and writes updated JSON + sources.md when all sources verify", async () => {
    const srv = await startTestServer();
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "check-sources-"));
    const jsonFile = path.join(tmpDir, "sources.json");
    try {
      await writeFile(
        jsonFile,
        JSON.stringify({
          version: 1,
          sources: [
            {
              id: "S-01",
              title: "Guide",
              url: `${srv.baseUrl}/verified-html`,
              supports: "Deterministic checks",
              quotes: ["Always run"],
            },
          ],
        }),
        "utf8"
      );

      const { stdout } = await execFileAsync(process.execPath, [
        scriptPath,
        "--file",
        jsonFile,
        "--write",
        "--json",
      ]);
      const parsed = JSON.parse(stdout);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.summary.verified, 1);

      const updated = JSON.parse(await readFile(jsonFile, "utf8"));
      assert.equal(updated.sources[0].status, "verified");
      const md = await readFile(path.join(tmpDir, "sources.md"), "utf8");
      assert.match(md, /\| S-01 \| \[Guide\]/);
      assert.doesNotMatch(md, /CURSOR_PLUGIN_ROOT/);
      assert.doesNotMatch(md, /\/cursor\/stores\/self/);
      assert.doesNotMatch(md, /check-sources\.mjs/);
      assert.doesNotMatch(md, /```/);
    } finally {
      await srv.close();
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("exits 1 on drift, 1 on --check-refs failure, and 2 on invalid schema or missing refs path", async () => {
    const srv = await startTestServer();
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "check-sources-err-"));
    const driftFile = path.join(tmpDir, "drift.json");
    const okFile = path.join(tmpDir, "ok.json");
    const badFile = path.join(tmpDir, "bad.json");
    const notesFile = path.join(tmpDir, "findings.md");
    try {
      await writeFile(
        driftFile,
        JSON.stringify({
          version: 1,
          sources: [
            {
              id: "S-01",
              title: "Drifted",
              url: `${srv.baseUrl}/drifted-text`,
              supports: "Old quote",
              quotes: ["missing quote"],
            },
          ],
        }),
        "utf8"
      );
      await writeFile(
        okFile,
        JSON.stringify({
          version: 1,
          sources: [
            {
              id: "S-01",
              title: "Guide",
              url: `${srv.baseUrl}/verified-html`,
              supports: "Good",
              quotes: ["Always run"],
              verified: "2025-01-01",
              status: "verified",
            },
          ],
        }),
        "utf8"
      );
      await writeFile(badFile, JSON.stringify({ sources: [{ id: "" }] }), "utf8");
      await writeFile(notesFile, "- **[Verified]** Dangling ref ([S-42])\n", "utf8");

      await assert.rejects(
        () => execFileAsync(process.execPath, [scriptPath, "--file", driftFile, "--json"]),
        (err) => err.code === 1
      );

      await assert.rejects(
        () =>
          execFileAsync(process.execPath, [
            scriptPath,
            "--file",
            okFile,
            "--offline",
            "--check-refs",
            notesFile,
            "--json",
          ]),
        (err) => err.code === 1 && JSON.parse(err.stdout).refs.issues[0].type === "dangling"
      );

      await assert.rejects(
        () => execFileAsync(process.execPath, [scriptPath, "--file", badFile, "--json"]),
        (err) => err.code === 2
      );

      await assert.rejects(
        () =>
          execFileAsync(process.execPath, [
            scriptPath,
            "--file",
            okFile,
            "--offline",
            "--check-refs",
            path.join(tmpDir, "does-not-exist.md"),
          ]),
        (err) => err.code === 2
      );

      const { stdout } = await execFileAsync(process.execPath, [
        scriptPath,
        "--file",
        okFile,
        "--offline",
        "--max-age",
        "30",
        "--json",
      ]);
      const parsed = JSON.parse(stdout);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.summary.stale, 1);
    } finally {
      await srv.close();
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("parses CLI options cleanly including --check-refs and --max-age", () => {
    const opts = parseArgs([
      "--file",
      "a.json",
      "--only",
      "S-01,S-02",
      "--offline",
      "--check-refs",
      "./research",
      "--max-age=30",
      "--json",
      "--retries=3",
    ]);
    assert.equal(opts.file, "a.json");
    assert.deepEqual(opts.only, ["S-01", "S-02"]);
    assert.equal(opts.offline, true);
    assert.equal(opts.checkRefs, "./research");
    assert.equal(opts.maxAgeDays, 30);
    assert.equal(opts.json, true);
    assert.equal(opts.retries, 3);

    assert.throws(() => parseArgs(["--max-age", "-5"]), /--max-age/);
  });
});

describe("running without the plugin installed", () => {
  const offlineDoc = JSON.stringify({
    version: 1,
    sources: [
      {
        id: "S-01",
        title: "Guide",
        url: "https://docs.example.com/guide",
        supports: "Deterministic checks",
        quotes: ["Always run"],
      },
    ],
  });

  it("resolves the default sources file from the working directory, then beside the script", () => {
    const cwd = path.join(path.sep, "work");
    const scriptDir = path.join(path.sep, "store", "internal");
    const legacy = path.join(cwd, "research", "sources.json");
    const storeRoot = path.join(cwd, "internal", "research", "sources.json");
    const besideScript = path.join(scriptDir, "research", "sources.json");
    const resolve = (present) =>
      resolveDefaultSourcesFile({ cwd, scriptDir, exists: (file) => present.includes(file) });

    assert.equal(resolve([legacy, storeRoot, besideScript]), legacy);
    assert.equal(resolve([storeRoot, besideScript]), storeRoot);
    assert.equal(resolve([besideScript]), besideScript);
    assert.equal(resolve([]), legacy);

    assert.equal(parseArgs([]).fileGiven, false);
    assert.equal(parseArgs(["--file", "a.json"]).fileGiven, true);
    assert.equal(parseArgs(["a.json"]).fileGiven, true);
  });

  it("runs as a store copy with CURSOR_PLUGIN_ROOT unset and no --file, from an unrelated directory", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "check-sources-store-"));
    const internalDir = path.join(tmpDir, "store", "internal");
    const elsewhere = path.join(tmpDir, "elsewhere");
    const scriptCopy = path.join(internalDir, "check-sources.mjs");
    try {
      await mkdir(path.join(internalDir, "research"), { recursive: true });
      await mkdir(elsewhere, { recursive: true });
      await copyFile(scriptPath, scriptCopy);
      await writeFile(path.join(internalDir, "research", "sources.json"), offlineDoc, "utf8");
      await writeFile(
        path.join(internalDir, "research", "findings.md"),
        "- **[Unverified]** The guide recommends deterministic checks ([S-01]).\n",
        "utf8"
      );

      const env = { ...process.env };
      delete env.CURSOR_PLUGIN_ROOT;
      const { stdout } = await execFileAsync(
        process.execPath,
        [scriptCopy, "--offline", "--json", "--check-refs", path.join(internalDir, "research")],
        { cwd: elsewhere, env }
      );
      const parsed = JSON.parse(stdout);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.offline, true);
      assert.equal(parsed.summary.total, 1);
      assert.equal(parsed.refs.citationsChecked, 1);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});
