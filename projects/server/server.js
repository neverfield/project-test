import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import compression from 'compression';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONTEXT = `/${process.env.CONTEXT || 'angular-ngrx-material-starter'}`;
const PORT = Number(process.env.PORT) || 4000;
const DIST_DIR = path.resolve(
  __dirname,
  '../../dist/angular-ngrx-material-starter'
);

const app = express();

app.use(compression());
app.use(CONTEXT, express.static(DIST_DIR));
app.use('/', express.static(DIST_DIR));

app.use((req, res, next) => {
  if (req.method !== 'GET' || path.extname(req.path) || !req.accepts('html')) {
    next();
    return;
  }
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`App running on http://localhost:${PORT}${CONTEXT}`);
});
