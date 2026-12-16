import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_CONTEXT = '/angular-ngrx-material-starter';
export const DEFAULT_DIST_DIR = path.resolve(
  __dirname,
  '../../dist/angular-ngrx-material-starter'
);

const HASHED_ASSET_PATTERN = /\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(js|css|map)$/;

export function normalizeContextPath(rawContext = DEFAULT_CONTEXT) {
  const trimmed = String(rawContext)
    .trim()
    .replace(/^\/+|\/+$/g, '');
  if (!trimmed) {
    return '/';
  }
  const normalized = trimmed.replace(/\/+/g, '/');
  return `/${normalized}`;
}

function setStaticCacheHeaders(res, filePath) {
  const normalizedPath = filePath.split(path.sep).join('/');
  if (normalizedPath.endsWith('/index.html')) {
    res.setHeader('Cache-Control', 'no-cache');
    return;
  }
  if (HASHED_ASSET_PATTERN.test(normalizedPath)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
}

export function createApp({
  distDir = DEFAULT_DIST_DIR,
  context = process.env.CONTEXT || DEFAULT_CONTEXT
} = {}) {
  const resolvedDistDir = path.resolve(distDir);
  const indexHtmlPath = path.join(resolvedDistDir, 'index.html');
  const contextPath = normalizeContextPath(context);

  const app = express();
  app.disable('x-powered-by');
  app.use(compression());

  const staticMiddleware = express.static(resolvedDistDir, {
    index: 'index.html',
    setHeaders: setStaticCacheHeaders
  });

  if (contextPath !== '/') {
    app.use(contextPath, staticMiddleware);
  }
  app.use('/', staticMiddleware);

  app.use((req, res, next) => {
    if (
      (req.method !== 'GET' && req.method !== 'HEAD') ||
      path.extname(req.path) ||
      !req.accepts('html')
    ) {
      next();
      return;
    }

    if (!fs.existsSync(indexHtmlPath)) {
      res
        .status(503)
        .type('text/plain')
        .send(
          'Production build not found. Run "npm run build" or "npm run build:subpath" first.'
        );
      return;
    }

    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexHtmlPath);
  });

  return app;
}

function isDirectExecution() {
  const entryPath = process.argv[1];
  if (!entryPath) {
    return false;
  }
  return path.resolve(entryPath) === __filename;
}

if (isDirectExecution()) {
  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST;
  const contextPath = normalizeContextPath(
    process.env.CONTEXT || DEFAULT_CONTEXT
  );
  const indexHtmlPath = path.join(DEFAULT_DIST_DIR, 'index.html');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error(
      `Production build not found at ${indexHtmlPath}. Run "npm run build" or "npm run build:subpath" first.`
    );
    process.exit(1);
  }

  const app = createApp({ distDir: DEFAULT_DIST_DIR, context: contextPath });
  const onListening = () => {
    const displayHost = host || 'localhost';
    const rootUrl = `http://${displayHost}:${String(port)}/`;
    const subpathUrl =
      contextPath === '/'
        ? rootUrl
        : `http://${displayHost}:${String(port)}${contextPath}/`;
    console.log(`App running on ${rootUrl} (subpath: ${subpathUrl})`);
  };

  if (host) {
    app.listen(port, host, onListening);
  } else {
    app.listen(port, onListening);
  }
}
