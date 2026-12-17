import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { buildSteps, parseArgs, pickSlug, renderVisual } from "./render-bootstrap-visual.mjs";

const execFileAsync = promisify(execFile);
const scriptPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "render-bootstrap-visual.mjs"
);

function assertHostCompliant(html, slug) {
  assert.ok(html.startsWith(`<div id="${slug}" class="vis-section-stack">`));
  assert.doesNotMatch(html, /<!DOCTYPE|<html|<head|<body/i);
  assert.doesNotMatch(html, /<!--|\/\*/);
  assert.doesNotMatch(html, /font-size|line-height/);
  assert.match(html, /container-type: inline-size/);
  assert.match(html, /@container \(max-width: 560px\)/);
  const selectors = html
    .split("\n")
    .filter((line) => /\{.*\}/.test(line) && !line.includes("@container"))
    .map((line) => line.trim());
  assert.ok(selectors.length > 20);
  for (const selector of selectors) assert.ok(selector.startsWith(`#${slug} `), selector);
}

describe("renderVisual", () => {
  it("renders step 1 with the safety promise, who acts, the Then bar, and only the given chips", () => {
    const html = renderVisual({
      slug: "bootstrap-step-1",
      step: 1,
      found: ["repo org/service", 'cloud workspace "default"'],
    });
    assertHostCompliant(html, "bootstrap-step-1");
    assert.match(html, /<h3>Setting up your project<\/h3>/);
    assert.match(html, /Nothing in your code changes until you approve the plan in step 3\./);
    assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1);
    assert.match(html, /Tell me the goal[\s\S]*You · now/);
    assert.match(html, /Research &amp; quick checks[\s\S]*>Agent</);
    assert.match(html, /Review the plan[\s\S]*>You</);
    assert.match(html, /Agents work the tasks you approved/);
    assert.equal((html.match(/class="vis-badge">/g) ?? []).length, 2);
    assert.match(html, /cloud workspace &quot;default&quot;/);
  });

  it("renders done, skipped, playbook, and in-flight variants", () => {
    const step2 = renderVisual({
      slug: "bootstrap-step-2",
      step: 2,
      inFlight: true,
      done1: "Upgrade · just you",
    });
    assertHostCompliant(step2, "bootstrap-step-2");
    assert.match(step2, /pb-done[\s\S]*Upgrade · just you[\s\S]*>Done</);
    assert.match(step2, /Check existing work &amp; research[\s\S]*Agent · now/);
    assert.match(step2, /no repos connected yet/);

    const step3 = renderVisual({
      slug: "bootstrap-step-3-2",
      step: 3,
      playbook: true,
      done1: "On-call queue · team",
      skip2: "No blocking unknowns",
    });
    assertHostCompliant(step3, "bootstrap-step-3-2");
    assert.match(step3, /approve the playbook in step 3/);
    assert.match(step3, /pb-skipped[\s\S]*No blocking unknowns[\s\S]*>Skipped</);
    assert.match(step3, /Review the playbook[\s\S]*You · now/);
    assert.equal((step3.match(/aria-current="step"/g) ?? []).length, 1);
  });

  it("escapes HTML and rejects missing facts, long text, and chip dumps", () => {
    const html = renderVisual({ slug: "s", step: 1, found: ["<script>alert(1)</script>"] });
    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /&lt;script&gt;/);

    assert.throws(() => buildSteps({ step: 2 }), /--done1/);
    assert.throws(() => buildSteps({ step: 3, done1: "ok" }), /--done2/);
    assert.throws(() => buildSteps({ step: 3, done1: "a", done2: "b", skip2: "c" }), /not both/);
    assert.throws(() => buildSteps({ step: 4 }), /--step/);
    assert.throws(() => buildSteps({ step: 2, done1: "x".repeat(49) }), /48 characters/);
    assert.throws(
      () => renderVisual({ slug: "s", step: 1, found: ["a", "b", "c", "d", "e", "f", "g"] }),
      /At most 6/
    );
    assert.throws(() => renderVisual({ slug: "Bad Slug", step: 1 }), /slug/);
  });
});

describe("fallback sample", () => {
  it("stays identical to the script's step 2 output", async () => {
    const samplePath = path.resolve(
      path.dirname(scriptPath),
      "../skills/project-bootstrap/references/onboarding-visual.sample.html"
    );
    const expected = renderVisual({
      slug: "bootstrap-step-2",
      step: 2,
      done1: "Upgrade · just you",
      found: ["repo org/service", "cloud workspace default"],
    });
    assert.equal(await readFile(samplePath, "utf8"), expected);
  });
});

describe("CLI", () => {
  it("picks a fresh slug per update and prints the embed line", async () => {
    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "bootstrap-visual-"));
    const outDir = path.join(tmpDir, "visualizations");
    try {
      const args = [scriptPath, "--out", outDir, "--step", "1", "--found", "repo org/service"];
      const first = await execFileAsync(process.execPath, args);
      const second = await execFileAsync(process.execPath, args);

      assert.deepEqual((await readdir(outDir)).sort(), [
        "bootstrap-step-1-2.html",
        "bootstrap-step-1.html",
      ]);
      assert.match(
        first.stdout,
        /<cursor-content kind="visualization" src="visualizations\/bootstrap-step-1\.html"><\/cursor-content>/
      );
      assert.match(second.stdout, /src="visualizations\/bootstrap-step-1-2\.html"/);
      const rerun = await readFile(path.join(outDir, "bootstrap-step-1-2.html"), "utf8");
      assertHostCompliant(rerun, "bootstrap-step-1-2");

      assert.equal(pickSlug(outDir, 2), "bootstrap-step-2");
      assert.equal(pickSlug(outDir, 1), "bootstrap-step-1-3");
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("exits 2 on usage errors and parses repeated and inline flags", async () => {
    await assert.rejects(
      () => execFileAsync(process.execPath, [scriptPath, "--step", "1"]),
      (error) => error.code === 2 && /--out/.test(error.stderr)
    );
    const opts = parseArgs(["--out=v", "--step=3", "--found", "a", "--found=b", "--skip2", "None", "--playbook"]);
    assert.deepEqual(
      { out: opts.out, step: opts.step, found: opts.found, skip2: opts.skip2, playbook: opts.playbook },
      { out: "v", step: 3, found: ["a", "b"], skip2: "None", playbook: true }
    );
    assert.throws(() => parseArgs(["--out", "v", "--bogus"]), /Unknown option/);
  });
});
