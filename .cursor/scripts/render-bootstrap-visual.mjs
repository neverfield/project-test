#!/usr/bin/env node
// Write one step of the 3-step /project-bootstrap progress visual, so the same
// HTML and CSS are never written by hand.
//
// Usage:
//   node scripts/render-bootstrap-visual.mjs --out /cursor/stores/self/visualizations --step 1 \
//     --found "repo org/service" --found "cloud workspace default"
//   node scripts/render-bootstrap-visual.mjs --out <dir> --step 2 --done1 "Upgrade · just you"
//   node scripts/render-bootstrap-visual.mjs --out <dir> --step 3 --done1 "Upgrade · just you" \
//     --done2 "2 risks found · plan drafted"
//   node scripts/render-bootstrap-visual.mjs --out <dir> --step 3 --done1 "..." --skip2 "No blocking unknowns"
//
// Options:
//   --playbook    ongoing queue wording ("playbook" instead of "plan")
//   --in-flight   step 2 reads "Check existing work & research"
//   --found       one chip per flag; repeatable; omit for "no repos connected yet"
//
// Prints the file path and the embed line to paste into chat on its own line.
//
// Exit codes: 0 = written, 2 = usage error.

import { existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHIPS = 6;
const MAX_CHIP_CHARS = 40;
const MAX_DESC_CHARS = 48;

const CHECK_ICON =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2 4.8 8.5 9.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></svg>';

const CSS_RULES = [
  "{ container-type: inline-size; }",
  ".pb-safety { color: var(--foreground); }",
  ".pb-flow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, 0.78fr); gap: 8px; }",
  ".pb-step { display: flex; flex-direction: column; gap: 6px; min-width: 0; }",
  ".pb-head { display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: start; gap: 6px; min-width: 0; }",
  ".pb-title { min-width: 0; }",
  ".pb-desc { min-width: 0; }",
  ".pb-num { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 999px; border: 1px solid var(--border); background: var(--muted); color: var(--muted-foreground); flex: 0 0 auto; }",
  ".pb-active .pb-num { border-color: var(--foreground); background: var(--card); color: var(--foreground); }",
  ".pb-done { border-color: var(--muted-foreground); }",
  ".pb-done .pb-num { border-color: var(--foreground); background: var(--foreground); color: var(--card); }",
  ".pb-done .pb-who { border-color: var(--foreground); color: var(--foreground); }",
  ".pb-skipped { border-style: dashed; background: transparent; }",
  ".pb-skipped .pb-title { color: var(--muted-foreground); }",
  ".pb-skipped .pb-who { border-style: dashed; color: var(--muted-foreground); }",
  ".pb-who { margin-top: auto; margin-left: auto; white-space: nowrap; align-self: flex-end; }",
  ".pb-then { border: 1px dashed var(--border); border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; justify-content: center; min-width: 0; }",
  ".pb-found { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }",
];

const NARROW_CSS_RULES = [
  ".pb-flow { grid-template-columns: minmax(0, 1fr); gap: 4px; }",
  ".pb-step { flex-direction: row; align-items: center; gap: 8px; padding: 8px 10px; }",
  ".pb-head { display: inline-flex; align-items: center; gap: 6px; flex: 0 1 auto; }",
  ".pb-desc { flex: 1 1 auto; }",
  ".pb-who { margin-top: 0; margin-left: auto; align-self: center; flex: 0 0 auto; }",
  ".pb-then { padding: 6px 10px; flex-direction: row; justify-content: flex-start; align-items: center; gap: 6px; }",
];

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderStyle(slug) {
  const scope = (rule) => `#${slug} ${rule}`;
  return [
    "  <style>",
    ...CSS_RULES.map((rule) => `    ${scope(rule)}`),
    "    @container (max-width: 560px) {",
    ...NARROW_CSS_RULES.map((rule) => `      ${scope(rule)}`),
    "    }",
    "  </style>",
  ].join("\n");
}

function renderStep({ number, title, state, desc, who }) {
  const head = (num) =>
    `<div class="pb-head">${num}<span class="pb-title">${escapeHtml(title)}</span></div>`;
  const plainNum = `<span class="pb-num vis-text-small">${number}</span>`;
  const badge = (text) => `<span class="vis-badge pb-who">${escapeHtml(text)}</span>`;
  const lines = {
    now: [
      '<div class="vis-card vis-category-surface vis-blue pb-step pb-active" aria-current="step">',
      `  ${head(plainNum)}`,
      `  <div class="pb-desc vis-text-small">${escapeHtml(desc)}</div>`,
      `  ${badge(`${who} · now`)}`,
    ],
    done: [
      '<div class="vis-card pb-step pb-done">',
      `  ${head(`<span class="pb-num vis-text-small" aria-hidden="true">${CHECK_ICON}</span>`)}`,
      `  <div class="pb-desc vis-text-small">${escapeHtml(desc)}</div>`,
      `  ${badge("Done")}`,
    ],
    skipped: [
      '<div class="vis-card pb-step pb-skipped">',
      `  ${head(plainNum)}`,
      `  <div class="pb-desc vis-text-small vis-text-muted">${escapeHtml(desc)}</div>`,
      `  ${badge("Skipped")}`,
    ],
    upcoming: [
      '<div class="vis-card pb-step">',
      `  ${head(plainNum)}`,
      `  <div class="pb-desc vis-text-small vis-text-muted">${escapeHtml(desc)}</div>`,
      `  ${badge(who)}`,
    ],
  }[state];
  return [...lines, "</div>"].map((line) => `      ${line}`).join("\n");
}

function requireShort(label, value, maxChars) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${label} needs a short plain-language value.`);
  }
  if (value.length > maxChars) {
    throw new Error(`${label} must be ${maxChars} characters or fewer (got ${value.length}).`);
  }
  return value.trim();
}

export function buildSteps({ step, playbook = false, inFlight = false, done1, done2, skip2 }) {
  if (![1, 2, 3].includes(step)) throw new Error("--step must be 1, 2, or 3.");
  if (step === 3 && done2 && skip2) throw new Error("Use --done2 or --skip2, not both.");

  const noun = playbook ? "playbook" : "plan";
  const steps = [
    { number: 1, title: "Tell me the goal", who: "You", desc: "Answer the card below · about 1 min" },
    {
      number: 2,
      title: inFlight ? "Check existing work & research" : "Research & quick checks",
      who: "Agent",
      desc: "I read code and docs, read-only",
    },
    { number: 3, title: `Review the ${noun}`, who: "You", desc: "Approve, change, or stop" },
  ];

  return steps.map((item) => {
    if (item.number === step) return { ...item, state: "now" };
    if (item.number > step) return { ...item, state: "upcoming" };
    if (item.number === 1) {
      return { ...item, state: "done", desc: requireShort("--done1", done1, MAX_DESC_CHARS) };
    }
    if (skip2) {
      return { ...item, state: "skipped", desc: requireShort("--skip2", skip2, MAX_DESC_CHARS) };
    }
    return { ...item, state: "done", desc: requireShort("--done2", done2, MAX_DESC_CHARS) };
  });
}

export function renderVisual({ slug, found = [], ...stepOptions }) {
  if (!/^[a-z0-9-]+$/.test(slug ?? "")) throw new Error("slug must be lowercase-kebab.");
  if (found.length > MAX_CHIPS) {
    throw new Error(
      `At most ${MAX_CHIPS} --found chips: list only the repos, workspace, and tools this work will use.`
    );
  }
  const chips = (found.length > 0 ? found : ["no repos connected yet"]).map((chip) =>
    requireShort("--found", chip, MAX_CHIP_CHARS)
  );
  const noun = stepOptions.playbook ? "playbook" : "plan";
  const steps = buildSteps(stepOptions);

  return [
    `<div id="${slug}" class="vis-section-stack">`,
    renderStyle(slug),
    '  <div class="vis-column" role="region" aria-label="Project setup progress">',
    '    <div class="vis-chart-meta">',
    '      <div class="vis-chart-meta-copy">',
    "        <h3>Setting up your project</h3>",
    `        <span class="pb-safety">Nothing in your code changes until you approve the ${noun} in step 3.</span>`,
    "      </div>",
    "    </div>",
    '    <div class="pb-flow">',
    ...steps.map(renderStep),
    '      <div class="pb-then">',
    '        <div class="vis-text-small vis-text-muted">Then</div>',
    '        <div class="vis-text-small vis-text-muted">Agents work the tasks you approved</div>',
    "      </div>",
    "    </div>",
    '    <div class="pb-found vis-text-small">',
    '      <span class="vis-text-muted">Found in this project:</span>',
    ...chips.map((chip) => `      <span class="vis-badge">${escapeHtml(chip)}</span>`),
    "    </div>",
    "  </div>",
    "</div>",
    "",
  ].join("\n");
}

export function pickSlug(outDir, step, exists = existsSync) {
  const base = `bootstrap-step-${step}`;
  let slug = base;
  for (let n = 2; exists(path.join(outDir, `${slug}.html`)); n++) {
    slug = `${base}-${n}`;
  }
  return slug;
}

export function parseArgs(argv) {
  const opts = { out: null, step: null, playbook: false, inFlight: false, found: [], help: false };
  const valueFlags = { "--out": "out", "--done1": "done1", "--done2": "done2", "--skip2": "skip2" };

  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].startsWith("--") ? argv[i].split(/=(.*)/s, 2) : [argv[i]];
    const value = () => {
      const next = inline ?? argv[++i];
      if (next === undefined) throw new Error(`Missing value for ${flag}.`);
      return next;
    };
    if (flag === "--help" || flag === "-h") opts.help = true;
    else if (flag === "--playbook") opts.playbook = true;
    else if (flag === "--in-flight") opts.inFlight = true;
    else if (flag === "--step") opts.step = Number(value());
    else if (flag === "--found") opts.found.push(value());
    else if (flag in valueFlags) opts[valueFlags[flag]] = value();
    else throw new Error(`Unknown option: ${argv[i]}`);
  }

  if (!opts.help && !opts.out) throw new Error("Missing --out <visualizations directory>.");
  return opts;
}

function runCli(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
    if (opts.help) {
      console.log(
        'Usage: node render-bootstrap-visual.mjs --out <dir> --step <1|2|3> [--found "<chip>"]... [--done1 "<fact>"] [--done2 "<fact>" | --skip2 "<reason>"] [--playbook] [--in-flight]'
      );
      return 0;
    }
    const outDir = path.resolve(opts.out);
    mkdirSync(outDir, { recursive: true });
    const slug = pickSlug(outDir, opts.step);
    const html = renderVisual({ ...opts, slug });
    const file = path.join(outDir, `${slug}.html`);
    writeFileSync(file, html, "utf8");
    console.log(file);
    console.log(
      `<cursor-content kind="visualization" src="${path.basename(outDir)}/${slug}.html"></cursor-content>`
    );
    return 0;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 2;
  }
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
  process.exit(runCli(process.argv.slice(2)));
}
