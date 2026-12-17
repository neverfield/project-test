#!/usr/bin/env node
// Validate and re-verify a Project's research/sources.json against live primary URLs.
//
// Usage:
//   node scripts/check-sources.mjs --file /cursor/stores/self/internal/research/sources.json
//   node scripts/check-sources.mjs --file ./research/sources.json --write
//   node scripts/check-sources.mjs --file ./research/sources.json --only S-01,S-03 --json
//   node scripts/check-sources.mjs --file ./research/sources.json --offline --json
//   node scripts/check-sources.mjs --file ./research/sources.json --check-refs ./research --max-age 30
//
// The script has no dependencies, so it also runs as a copy outside the plugin
// (for example <store>/internal/check-sources.mjs on a machine without the plugin).
// Without --file it looks for research/sources.json or internal/research/sources.json
// under the working directory, then research/sources.json beside the script.
//
// Exit codes:
//   0 = all targeted sources verified (or schema valid under --offline) and --check-refs clean
//   1 = one or more sources changed, blocked, or unreachable, or --check-refs failed
//   2 = CLI usage error, unreadable file, invalid JSON, or schema validation failure

import { existsSync, realpathSync } from "node:fs";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BLOCKED_ERROR_PATTERNS = [
  /ENOTFOUND/i,
  /EAI_AGAIN/i,
  /ECONNREFUSED/i,
  /ECONNRESET/i,
  /ETIMEDOUT/i,
  /ENETUNREACH/i,
  /EHOSTUNREACH/i,
  /EACCES/i,
  /ERR_TLS/i,
  /UNABLE_TO_VERIFY_LEAF_SIGNATURE/i,
  /CERT_/i,
  /blocked/i,
  /egress/i,
  /proxy/i,
  /TimeoutError/i,
  /AbortError/i,
];

const USER_AGENT = "Cursor-Project-Bootstrap-SourceCheck/0.1";
const ACCEPT_LANGUAGE = "en-US,en;q=0.9";
const SPA_MIN_TEXT_CHARS = 120;

function safeUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function isRawTextUrl(url) {
  const parsed = safeUrl(url);
  return Boolean(parsed && /\.(txt|md|json)$/i.test(parsed.pathname));
}

function computeAgeDays(dateStr, todayStr) {
  if (typeof dateStr !== "string" || !dateStr.trim()) return null;
  const thenMs = Date.parse(dateStr.length === 10 ? `${dateStr}T00:00:00Z` : dateStr);
  const nowMs = Date.parse(todayStr.length === 10 ? `${todayStr}T00:00:00Z` : todayStr);
  if (!Number.isFinite(thenMs) || !Number.isFinite(nowMs)) return null;
  return Math.floor((nowMs - thenMs) / 86_400_000);
}

export function htmlToText(body) {
  return String(body)
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;|&ldquo;|&rdquo;/gi, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&mdash;|&ndash;/gi, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeText(value) {
  return String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function validateSourcesDoc(doc) {
  const errors = [];
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    return ["Root JSON value must be an object."];
  }
  if (!Array.isArray(doc.sources)) {
    return ['"sources" must be an array.'];
  }

  const seenIds = new Set();
  doc.sources.forEach((source, index) => {
    const prefix = `sources[${index}]`;
    if (!source || typeof source !== "object" || Array.isArray(source)) {
      errors.push(`${prefix} must be an object.`);
      return;
    }

    for (const field of ["id", "title", "url", "supports"]) {
      if (typeof source[field] !== "string" || source[field].trim().length === 0) {
        errors.push(`${prefix}.${field} must be a non-empty string.`);
      }
    }

    if (typeof source.id === "string" && source.id.trim().length > 0) {
      if (seenIds.has(source.id)) {
        errors.push(`${prefix}.id "${source.id}" is duplicated.`);
      }
      seenIds.add(source.id);
    }

    if (typeof source.url === "string" && source.url.trim().length > 0) {
      const parsed = safeUrl(source.url);
      if (!parsed) {
        errors.push(`${prefix}.url "${source.url}" is not a valid URL.`);
      } else if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        errors.push(`${prefix}.url must use http or https protocol.`);
      }
    }

    if (!Array.isArray(source.quotes) || source.quotes.length === 0) {
      errors.push(`${prefix}.quotes must be a non-empty array of strings.`);
    } else {
      source.quotes.forEach((quote, qIndex) => {
        if (typeof quote !== "string" || quote.trim().length === 0) {
          errors.push(`${prefix}.quotes[${qIndex}] must be a non-empty string.`);
        }
      });
    }
  });

  return errors;
}

export function classifyFailure(httpStatus, errorText) {
  if (httpStatus === 403 || httpStatus === 407) {
    return "blocked";
  }
  if (httpStatus === 0 && errorText) {
    const isBlocked = BLOCKED_ERROR_PATTERNS.some((pattern) => pattern.test(errorText));
    return isBlocked ? "blocked" : "unreachable";
  }
  return "unreachable";
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeFetchResult(overrides) {
  return {
    httpStatus: 0,
    text: "",
    plainTextLength: 0,
    isHtml: false,
    hasScript: false,
    finalUrl: null,
    redirected: false,
    error: null,
    ...overrides,
  };
}

async function fetchSourceText(url, { fetchImpl, timeoutMs, retries, retryDelayMs, accept = null }) {
  const headers = {
    "user-agent": USER_AGENT,
    "accept-language": ACCEPT_LANGUAGE,
    ...(accept ? { accept } : {}),
  };
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      const finalUrl = response.url || url;
      const redirected = Boolean(response.redirected || (response.url && response.url !== url));
      if (!response.ok) {
        return makeFetchResult({
          httpStatus: response.status,
          finalUrl: redirected ? finalUrl : null,
          redirected,
          error: `HTTP ${response.status}`,
        });
      }
      const body = await response.text();
      const contentType = response.headers?.get?.("content-type") ?? "";
      const isHtml = contentType.toLowerCase().includes("html") || /^\s*<!doctype\s+html|<html[\s>]/i.test(body);
      const plainText = isHtml ? htmlToText(body) : body;
      return makeFetchResult({
        httpStatus: response.status,
        text: normalizeText(plainText),
        plainTextLength: plainText.length,
        isHtml,
        hasScript: isHtml && /<script[\s>]/i.test(body),
        finalUrl: redirected ? finalUrl : null,
        redirected,
      });
    } catch (error) {
      const message = error?.cause ? `${String(error)} (${String(error.cause)})` : String(error);
      if (attempt === retries) return makeFetchResult({ error: message });
      if (retryDelayMs > 0) await sleep(retryDelayMs * attempt);
    }
  }
  return makeFetchResult({ error: "Unknown fetch error" });
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  const indexed = items.map((item, index) => ({ item, index }));
  const runners = Array.from({ length: Math.min(limit, Math.max(1, indexed.length)) }, async () => {
    while (indexed.length > 0) {
      const next = indexed.shift();
      if (!next) break;
      results[next.index] = await worker(next.item);
    }
  });
  await Promise.all(runners);
  return results;
}

export async function checkSources(
  doc,
  {
    only = null,
    offline = false,
    maxAgeDays = null,
    today = new Date().toISOString().slice(0, 10),
    fetchImpl = fetch,
    timeoutMs = 30_000,
    retries = 2,
    retryDelayMs = 500,
    concurrency = 4,
  } = {}
) {
  const validationErrors = validateSourcesDoc(doc);
  if (validationErrors.length > 0) {
    return {
      ok: false,
      schemaErrors: validationErrors,
      checkedAt: today,
      offline,
      summary: { total: 0, verified: 0, changed: 0, blocked: 0, unreachable: 0, offline: 0, stale: 0 },
      results: [],
    };
  }

  const onlySet = only && only.length > 0 ? new Set(only) : null;
  const targets = doc.sources.filter((source) => !onlySet || onlySet.has(source.id));

  if (offline) {
    const results = targets.map((source) => {
      const priorStatus = source.status ?? "unchecked";
      const priorDate = source.verified ?? source.verifiedAt ?? source.fetchedAt ?? source.lastChecked;
      const ageDays = computeAgeDays(priorDate, today);
      const stale =
        maxAgeDays !== null && priorStatus === "verified" && ageDays !== null && ageDays > maxAgeDays;
      const warnings = stale
        ? [`stale (verified ${ageDays}d ago; exceeds --max-age ${maxAgeDays}d)`]
        : [];
      return {
        id: source.id,
        title: source.title,
        url: source.url,
        finalUrl: source.finalUrl ?? null,
        status: "offline",
        priorStatus,
        httpStatus: null,
        missingQuotes: [],
        stale,
        ageDays,
        warnings,
        diagnostic: null,
        pasteBackNeeded: false,
        error: null,
      };
    });
    return {
      ok: true,
      schemaErrors: [],
      checkedAt: today,
      offline: true,
      summary: {
        total: results.length,
        verified: 0,
        changed: 0,
        blocked: 0,
        unreachable: 0,
        offline: results.length,
        stale: results.filter((r) => r.stale).length,
      },
      results,
    };
  }

  const results = await mapLimit(targets, concurrency, async (source) => {
    const priorDate = source.verified ?? source.verifiedAt ?? source.fetchedAt ?? source.lastChecked;
    let fetched = await fetchSourceText(source.url, {
      fetchImpl,
      timeoutMs,
      retries,
      retryDelayMs,
    });

    let missingQuotes =
      fetched.httpStatus === 200
        ? source.quotes.filter((quote) => !fetched.text.includes(normalizeText(quote)))
        : [...source.quotes];

    if (
      fetched.httpStatus === 200 &&
      missingQuotes.length > 0 &&
      fetched.isHtml &&
      !isRawTextUrl(source.url)
    ) {
      const retry = await fetchSourceText(source.url, {
        fetchImpl,
        timeoutMs,
        retries: 1,
        retryDelayMs: 0,
        accept: "text/markdown, text/html;q=0.9",
      });
      if (retry.httpStatus === 200) {
        const retryMissing = source.quotes.filter(
          (quote) => !retry.text.includes(normalizeText(quote))
        );
        if (retryMissing.length < missingQuotes.length) {
          fetched = retry;
          missingQuotes = retryMissing;
        }
      }
    }

    const status =
      fetched.httpStatus === 200
        ? missingQuotes.length === 0
          ? "verified"
          : "changed"
        : classifyFailure(fetched.httpStatus, fetched.error);

    const warnings = [];
    let diagnostic = null;

    if (fetched.redirected && fetched.finalUrl) {
      const origHost = safeUrl(source.url)?.hostname?.toLowerCase();
      const finalHost = safeUrl(fetched.finalUrl)?.hostname?.toLowerCase();
      if (origHost && finalHost && origHost !== finalHost) {
        warnings.push(`redirected to different host (${finalHost})`);
      }
    }

    if (fetched.httpStatus === 200) {
      if (isRawTextUrl(source.url) && fetched.isHtml) {
        diagnostic =
          "content-type mismatch: HTML returned for text/markdown/json URL (possible SPA shell or JS-rendered page)";
        warnings.push(diagnostic);
      } else if (fetched.isHtml && fetched.hasScript && fetched.plainTextLength < SPA_MIN_TEXT_CHARS) {
        diagnostic = "possible SPA shell or JS-rendered page";
        warnings.push(diagnostic);
      }
    }

    const ageDays = computeAgeDays(priorDate, today);
    const stale =
      maxAgeDays !== null && status === "verified" && ageDays !== null && ageDays > maxAgeDays;
    if (stale) {
      warnings.push(`stale (verified ${ageDays}d ago; exceeds --max-age ${maxAgeDays}d)`);
    }

    source.lastChecked = today;
    source.status = status;
    if (status === "verified") {
      source.verified = today;
    }
    if (fetched.redirected && fetched.finalUrl) {
      source.finalUrl = fetched.finalUrl;
    } else {
      delete source.finalUrl;
    }

    return {
      id: source.id,
      title: source.title,
      url: source.url,
      finalUrl: fetched.finalUrl,
      status,
      httpStatus: fetched.httpStatus,
      missingQuotes,
      stale,
      ageDays,
      warnings,
      diagnostic,
      pasteBackNeeded: status === "blocked" || status === "unreachable",
      error: fetched.error,
    };
  });

  const summary = {
    total: results.length,
    verified: results.filter((r) => r.status === "verified").length,
    changed: results.filter((r) => r.status === "changed").length,
    blocked: results.filter((r) => r.status === "blocked").length,
    unreachable: results.filter((r) => r.status === "unreachable").length,
    offline: 0,
    stale: results.filter((r) => r.stale).length,
  };

  return {
    ok: summary.verified === summary.total,
    schemaErrors: [],
    checkedAt: today,
    offline: false,
    summary,
    results,
  };
}

const EXCEPTION_LABEL_TERM =
  "(?:unverified(?:\\s*\\/\\s*blocked)?|blocked|conflicting|synthetic\\s*\\/\\s*local\\s+only|inferred|changed|stale)";

const EXCEPTION_LABEL_PATTERNS = [
  new RegExp(`\\[${EXCEPTION_LABEL_TERM}(?:\\s*(?:\\([^)]*\\)|[:\\u2014-][^\\]]*))?\\]`, "i"),
  new RegExp(`\\*\\*${EXCEPTION_LABEL_TERM}(?:\\s*\\([^)]*\\))?:?\\*\\*`, "i"),
  new RegExp("`" + `${EXCEPTION_LABEL_TERM}(?:\\s*\\([^)]*\\))?` + "`", "i"),
  new RegExp(
    `\\|\\s*(?:\\*\\*|\`)?${EXCEPTION_LABEL_TERM}(?:\\s*\\([^)]*\\))?(?:\\*\\*|\`)?\\s*\\|`,
    "i"
  ),
  new RegExp(`^\\s*(?:[-*•]\\s+)?${EXCEPTION_LABEL_TERM}(?:\\s*\\([^)]*\\))?\\s*[:\\u2014-]`, "i"),
  new RegExp(`\\bstatus\\s*:\\s*${EXCEPTION_LABEL_TERM}\\b`, "i"),
];

function hasExceptionLabel(line) {
  return EXCEPTION_LABEL_PATTERNS.some((pattern) => pattern.test(line));
}

function isLineLabeledVerified(line) {
  if (/\b(?:not|non[-\s]+)\s*verified\b/i.test(line)) {
    return false;
  }
  return (
    /\[verified(?:\s*\([^)]*\))?\]/i.test(line) ||
    /\*\*verified(?:\s*\([^)]*\))?:?\*\*/i.test(line) ||
    /\|\s*(?:\*\*|`)?verified(?:\s*\([^)]*\))?(?:\*\*|`)?\s*\|/i.test(line) ||
    /^\s*(?:[-*•]\s+)?verified(?:\s*\([^)]*\))?\s*[:\u2014-]/i.test(line) ||
    /\bstatus\s*:\s*verified\b/i.test(line)
  );
}

async function collectMarkdownFiles(targetPath, isRoot = true) {
  const info = await stat(targetPath);
  if (info.isFile()) return [targetPath];
  if (!info.isDirectory()) return [];

  const entries = await readdir(targetPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(full, false)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      if (isRoot && entry.name.toLowerCase() === "sources.md") continue;
      files.push(full);
    }
  }
  return files.sort();
}

export async function checkRefs(doc, targetPath) {
  const files = await collectMarkdownFiles(targetPath);
  const sourceMap = new Map((doc.sources ?? []).map((s) => [s.id, s]));
  const issues = [];
  let citationsChecked = 0;

  for (const file of files) {
    const content = await readFile(file, "utf8");
    const lines = content.split(/\r?\n/);
    let inFence = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;

      const ids = [...line.matchAll(/\[(S-\d+)\]/g)].map((m) => m[1]);
      if (ids.length === 0) continue;

      const claimsVerified = isLineLabeledVerified(line);
      const labeledException = hasExceptionLabel(line);
      for (const id of ids) {
        citationsChecked++;
        const source = sourceMap.get(id);
        if (!source) {
          issues.push({
            type: "dangling",
            id,
            file,
            line: i + 1,
            reason: `Cited [${id}] is missing from sources.json`,
          });
        } else if (source.status !== "verified") {
          const sourceStatus = source.status ?? "unchecked";
          if (claimsVerified) {
            issues.push({
              type: "status_mismatch",
              id,
              sourceStatus,
              file,
              line: i + 1,
              reason: `Line labeled Verified cites [${id}] with status "${sourceStatus}"`,
            });
          } else if (!labeledException) {
            issues.push({
              type: "status_mismatch",
              id,
              sourceStatus,
              file,
              line: i + 1,
              reason: `Citation [${id}] implies Verified by default, but source status is "${sourceStatus}" (add an explicit exception label)`,
            });
          }
        }
      }
    }
  }

  return {
    path: targetPath,
    filesScanned: files.length,
    citationsChecked,
    ok: issues.length === 0,
    issues,
  };
}

export function renderSourcesMarkdown(doc) {
  const rows = (doc.sources ?? []).map((source) => {
    const statusLabel =
      source.status === "verified"
        ? `Verified (${source.verified ?? source.lastChecked ?? "unknown"})`
        : `${source.status ?? "unchecked"} (${source.lastChecked ?? "never"})`;
    return `| ${source.id} | [${source.title}](${source.url}) | ${source.supports} | ${statusLabel} |`;
  });

  return `# Research Sources

| ID | Primary Source | Supports | Status |
|---|---|---|---|
${rows.join("\n")}
`;
}

const DEFAULT_SOURCES_FILE = "./research/sources.json";

export function resolveDefaultSourcesFile({
  cwd = process.cwd(),
  scriptDir = path.dirname(fileURLToPath(import.meta.url)),
  exists = existsSync,
} = {}) {
  const candidates = [
    path.resolve(cwd, DEFAULT_SOURCES_FILE),
    path.resolve(cwd, "internal/research/sources.json"),
    path.resolve(scriptDir, "research/sources.json"),
  ];
  return candidates.find((candidate) => exists(candidate)) ?? candidates[0];
}

export function parseArgs(argv) {
  const opts = {
    file: DEFAULT_SOURCES_FILE,
    fileGiven: false,
    markdown: null,
    checkRefs: null,
    maxAgeDays: null,
    write: false,
    json: false,
    offline: false,
    only: null,
    timeoutMs: 30_000,
    retries: 2,
    concurrency: 4,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--write") {
      opts.write = true;
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--offline") {
      opts.offline = true;
    } else if (arg === "--file" || arg === "-f") {
      opts.file = argv[++i];
      opts.fileGiven = true;
    } else if (arg.startsWith("--file=")) {
      opts.file = arg.slice("--file=".length);
      opts.fileGiven = true;
    } else if (arg === "--markdown") {
      opts.markdown = argv[++i];
    } else if (arg.startsWith("--markdown=")) {
      opts.markdown = arg.slice("--markdown=".length);
    } else if (arg === "--check-refs") {
      opts.checkRefs = argv[++i];
    } else if (arg.startsWith("--check-refs=")) {
      opts.checkRefs = arg.slice("--check-refs=".length);
    } else if (arg === "--max-age") {
      opts.maxAgeDays = Number(argv[++i]);
    } else if (arg.startsWith("--max-age=")) {
      opts.maxAgeDays = Number(arg.slice("--max-age=".length));
    } else if (arg === "--only") {
      opts.only = (argv[++i] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith("--only=")) {
      opts.only = arg.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean);
    } else if (arg === "--timeout") {
      opts.timeoutMs = Number(argv[++i]);
    } else if (arg.startsWith("--timeout=")) {
      opts.timeoutMs = Number(arg.slice("--timeout=".length));
    } else if (arg === "--retries") {
      opts.retries = Number(argv[++i]);
    } else if (arg.startsWith("--retries=")) {
      opts.retries = Number(arg.slice("--retries=".length));
    } else if (arg === "--concurrency") {
      opts.concurrency = Number(argv[++i]);
    } else if (arg.startsWith("--concurrency=")) {
      opts.concurrency = Number(arg.slice("--concurrency=".length));
    } else if (!arg.startsWith("-")) {
      opts.file = arg;
      opts.fileGiven = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }

  if (!opts.file || typeof opts.file !== "string") {
    throw new Error("Missing required path for --file.");
  }
  if (opts.checkRefs !== null && (typeof opts.checkRefs !== "string" || !opts.checkRefs.trim())) {
    throw new Error("Missing required path for --check-refs.");
  }
  if (opts.maxAgeDays !== null && (!Number.isFinite(opts.maxAgeDays) || opts.maxAgeDays < 0)) {
    throw new Error("--max-age must be a non-negative number of days.");
  }
  if (!Number.isFinite(opts.timeoutMs) || opts.timeoutMs <= 0) {
    throw new Error("--timeout must be a positive number of milliseconds.");
  }
  if (!Number.isInteger(opts.retries) || opts.retries < 1) {
    throw new Error("--retries must be an integer >= 1.");
  }
  if (!Number.isInteger(opts.concurrency) || opts.concurrency < 1) {
    throw new Error("--concurrency must be an integer >= 1.");
  }

  return opts;
}

async function runCli(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 2;
  }

  if (opts.help) {
    console.log(
      "Usage: node check-sources.mjs [--file <sources.json>] [--write] [--markdown <sources.md>] [--only S-01,S-02] [--offline] [--check-refs <path>] [--max-age <days>] [--json] [--timeout <ms>] [--retries <n>] [--concurrency <n>]"
    );
    return 0;
  }

  const jsonPath = opts.fileGiven ? path.resolve(opts.file) : resolveDefaultSourcesFile();
  let doc;
  try {
    const raw = await readFile(jsonPath, "utf8");
    doc = JSON.parse(raw);
  } catch (error) {
    const payload = { ok: false, error: `Failed to read/parse ${jsonPath}: ${error.message}` };
    if (opts.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.error(payload.error);
    }
    return 2;
  }

  const report = await checkSources(doc, {
    only: opts.only,
    offline: opts.offline,
    maxAgeDays: opts.maxAgeDays,
    timeoutMs: opts.timeoutMs,
    retries: opts.retries,
    concurrency: opts.concurrency,
  });

  if (report.schemaErrors.length > 0) {
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.error("Schema validation failed:");
      for (const err of report.schemaErrors) console.error(`  - ${err}`);
    }
    return 2;
  }

  if (opts.checkRefs) {
    const refsPath = path.resolve(opts.checkRefs);
    try {
      report.refs = await checkRefs(doc, refsPath);
      report.ok = report.ok && report.refs.ok;
    } catch (error) {
      const payload = { ok: false, error: `Failed to scan refs at ${refsPath}: ${error.message}` };
      if (opts.json) {
        console.log(JSON.stringify(payload, null, 2));
      } else {
        console.error(payload.error);
      }
      return 2;
    }
  }

  if (opts.write && !opts.offline) {
    await writeFile(jsonPath, `${JSON.stringify(doc, null, 2)}\n`, "utf8");
    const mdPath = opts.markdown
      ? path.resolve(opts.markdown)
      : path.join(path.dirname(jsonPath), "sources.md");
    await writeFile(mdPath, renderSourcesMarkdown(doc), "utf8");
  }

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const item of report.results) {
      const detail =
        item.status === "verified" || item.status === "offline"
          ? ""
          : item.status === "changed"
            ? ` (missing quotes: ${item.missingQuotes.join(" | ")}${item.diagnostic ? `; ${item.diagnostic}` : ""})`
            : ` (${item.error ?? `HTTP ${item.httpStatus}`}; paste-back recommended)`;
      const warnList = (item.warnings ?? []).filter(
        (w) => !(item.status === "changed" && w === item.diagnostic)
      );
      const warnSuffix = warnList.length > 0 ? ` [warn: ${warnList.join("; ")}]` : "";
      console.log(`${item.status.padEnd(11)} ${item.id} ${item.title}${detail}${warnSuffix}`);
    }
    const staleSuffix =
      opts.maxAgeDays !== null || report.summary.stale > 0 ? `, ${report.summary.stale} stale` : "";
    console.log(
      `\nSummary: ${report.summary.verified}/${report.summary.total} verified, ${report.summary.changed} changed, ${report.summary.blocked} blocked, ${report.summary.unreachable} unreachable${staleSuffix}${report.offline ? " (offline schema check)" : ""}.`
    );
    if (report.refs) {
      console.log(
        `Refs: ${report.refs.citationsChecked} citations across ${report.refs.filesScanned} files, ${report.refs.issues.length} issue(s).`
      );
      for (const issue of report.refs.issues) {
        console.log(`  - ${issue.file}:${issue.line} [${issue.type}] ${issue.reason}`);
      }
    }
  }

  return report.ok ? 0 : 1;
}

function isEntryPoint() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  const code = await runCli(process.argv.slice(2));
  process.exit(code);
}
