import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, normalizeContextPath } from './server.js';

const tempDirs: string[] = [];
const activeServers: http.Server[] = [];

function createFixtureDist(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'anms-server-test-'));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    '<!doctype html><html><head><title>React Material Starter</title></head><body><div id="root"></div></body></html>',
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'assets', 'index-AbCdEf12.js'),
    `console.log("${'payload-'.repeat(300)}");`,
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'assets', 'en.json'),
    JSON.stringify({ 'anms.menu.about': 'About' }),
    'utf8'
  );
  return dir;
}

async function startTestServer(
  options: Parameters<typeof createApp>[0]
): Promise<string> {
  const app = createApp(options);
  const server = http.createServer(app);
  activeServers.push(server);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve();
    });
  });

  const address = server.address() as AddressInfo;
  return `http://127.0.0.1:${String(address.port)}`;
}

afterEach(async () => {
  while (activeServers.length > 0) {
    const server = activeServers.pop();
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });
    }
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('normalizeContextPath', () => {
  it('normalizes missing, leading, trailing, and repeated slashes', () => {
    expect(normalizeContextPath()).toBe('/angular-ngrx-material-starter');
    expect(normalizeContextPath('angular-ngrx-material-starter')).toBe(
      '/angular-ngrx-material-starter'
    );
    expect(normalizeContextPath('/angular-ngrx-material-starter/')).toBe(
      '/angular-ngrx-material-starter'
    );
    expect(normalizeContextPath('///custom//subpath///')).toBe(
      '/custom/subpath'
    );
    expect(normalizeContextPath('/')).toBe('/');
    expect(normalizeContextPath('   ')).toBe('/');
  });
});

describe('Express static server', () => {
  it('serves index.html at root and subpath with SPA fallback for deep links', async () => {
    const distDir = createFixtureDist();
    const baseUrl = await startTestServer({
      distDir,
      context: '/angular-ngrx-material-starter/'
    });

    for (const urlPath of [
      '/',
      '/examples/todos',
      '/angular-ngrx-material-starter/',
      '/angular-ngrx-material-starter/examples/todos'
    ]) {
      const response = await fetch(`${baseUrl}${urlPath}`, {
        headers: { Accept: 'text/html' }
      });
      expect(response.status).toBe(200);
      expect(response.headers.get('x-powered-by')).toBeNull();
      expect(response.headers.get('cache-control')).toBe('no-cache');
      const body = await response.text();
      expect(body).toContain('<div id="root"></div>');
    }
  });

  it('supports HEAD requests on SPA deep links', async () => {
    const distDir = createFixtureDist();
    const baseUrl = await startTestServer({ distDir });

    const response = await fetch(`${baseUrl}/examples/todos`, {
      method: 'HEAD',
      headers: { Accept: 'text/html' }
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    expect(response.headers.get('cache-control')).toBe('no-cache');
    expect(await response.text()).toBe('');
  });

  it('compresses large static assets and applies immutable caching to hashed bundles', async () => {
    const distDir = createFixtureDist();
    const baseUrl = await startTestServer({ distDir });

    const response = await fetch(
      `${baseUrl}/angular-ngrx-material-starter/assets/index-AbCdEf12.js`,
      {
        headers: { 'Accept-Encoding': 'gzip' }
      }
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable'
    );
    expect(response.headers.get('vary')).toContain('Accept-Encoding');
  });

  it('returns 404 for missing static assets and non-HTML requests', async () => {
    const distDir = createFixtureDist();
    const baseUrl = await startTestServer({ distDir });

    const missingJs = await fetch(`${baseUrl}/assets/missing.js`);
    expect(missingJs.status).toBe(404);

    const missingSubpathJson = await fetch(
      `${baseUrl}/angular-ngrx-material-starter/assets/missing.json`
    );
    expect(missingSubpathJson.status).toBe(404);

    const nonHtmlRoute = await fetch(`${baseUrl}/examples/todos`, {
      headers: { Accept: 'application/json' }
    });
    expect(nonHtmlRoute.status).toBe(404);
  });

  it('returns 503 when the build output index.html is missing', async () => {
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'anms-empty-'));
    tempDirs.push(emptyDir);
    const baseUrl = await startTestServer({ distDir: emptyDir });

    const response = await fetch(`${baseUrl}/examples/todos`, {
      headers: { Accept: 'text/html' }
    });
    expect(response.status).toBe(503);
    expect(await response.text()).toContain('Production build not found');
  });
});
