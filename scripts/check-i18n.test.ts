import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { LOCALES, NAMESPACES, validateI18nDirectory } from './check-i18n.mjs';

const tempDirs: string[] = [];

function createFixtureDir(
  overrides: Record<string, string | Record<string, unknown>> = {}
): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-check-'));
  tempDirs.push(dir);

  const baseKeys = {
    'anms.title.long': 'Starter',
    'anms.menu.about': 'About'
  };

  for (const ns of NAMESPACES) {
    const nsDir = ns.subdir ? path.join(dir, ns.subdir) : dir;
    fs.mkdirSync(nsDir, { recursive: true });
    for (const locale of LOCALES) {
      const relKey = ns.subdir
        ? `${ns.subdir}/${locale}.json`
        : `${locale}.json`;
      const override = overrides[relKey];
      const content =
        typeof override === 'string'
          ? override
          : JSON.stringify(override ?? baseKeys, null, 2);
      fs.writeFileSync(path.join(nsDir, `${locale}.json`), content, 'utf8');
    }
  }

  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('validateI18nDirectory', () => {
  it('passes strict key parity with zero warnings on the repository public/assets/i18n files', () => {
    const repoI18nDir = path.resolve(process.cwd(), 'public/assets/i18n');
    const result = validateI18nDirectory(repoI18nDir);

    expect(result.ok).toBe(true);
    expect(result.checkedFiles).toBe(18);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('fails when a locale is missing an expected key', () => {
    const dir = createFixtureDir({
      'de.json': { 'anms.title.long': 'Starter' }
    });

    const result = validateI18nDirectory(dir);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.stringContaining('[main/de] Missing keys (1): anms.menu.about')
    );
  });

  it('fails when a locale contains an unknown extra key', () => {
    const dir = createFixtureDir({
      'fr.json': {
        'anms.title.long': 'Starter',
        'anms.menu.about': 'About',
        'anms.extra.key': 'Unexpected'
      }
    });

    const result = validateI18nDirectory(dir);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.stringContaining(
        '[main/fr] Extra keys not in en.json (1): anms.extra.key'
      )
    );
  });

  it('fails on malformed JSON', () => {
    const dir = createFixtureDir({
      'examples/he.json': '{ invalid json'
    });

    const result = validateI18nDirectory(dir);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.stringContaining('[examples/he] Invalid JSON')
    );
  });

  it('fails on non-string values', () => {
    const dir = createFixtureDir({
      'ar.json': {
        'anms.title.long': 'Starter',
        'anms.menu.about': { nested: true }
      }
    });

    const result = validateI18nDirectory(dir);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.stringContaining('Non-string translation values')
    );
  });

  it('fails on duplicate JSON keys', () => {
    const dir = createFixtureDir({
      'es.json':
        '{\n  "anms.title.long": "A",\n  "anms.title.long": "B",\n  "anms.menu.about": "C"\n}'
    });

    const result = validateI18nDirectory(dir);
    expect(result.ok).toBe(false);
    expect(result.errors).toContainEqual(
      expect.stringContaining('Duplicate keys')
    );
  });
});
