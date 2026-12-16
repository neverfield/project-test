# React Material Starter

[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![code style: prettier](https://img.shields.io/badge/code_style-prettier-ff69b4.svg)](https://github.com/prettier/prettier)

A modern single-page application built with **React 19**, **TypeScript**, **Vite**, **Material UI (MUI)**, **Redux Toolkit**, **React Router**, and **i18next**, with unit/component testing via **Vitest + React Testing Library**, end-to-end verification via **Playwright**, and a hardened **Express** static server supporting both root (`/`) and subpath (`/angular-ngrx-material-starter/`) hosting.

## Table of Contents

- [Requirements](#requirements)
- [Getting Started](#getting-started)
- [Useful Commands](#useful-commands)
- [Features](#features)
- [Routes & Examples](#routes--examples)
- [Subpath Deployment & Static Server](#subpath-deployment--static-server)
- [Stack](#stack)
- [Continuous Integration](#continuous-integration)
- [Project Metadata](#project-metadata)

## Requirements

- **Node.js `>=22.22.0`** (tested on Node 22)
- **npm** (comes with Node.js)

## Getting Started

```bash
npm ci
npm run dev
```

The Vite development server starts on `http://localhost:4200`.

To build the subpath-capable production bundle and serve it through the Express static server:

```bash
npm run start:prod
```

This builds `dist/angular-ngrx-material-starter` with `VITE_BASE_PATH=/angular-ngrx-material-starter/` and serves it on `http://localhost:4000/` and `http://localhost:4000/angular-ngrx-material-starter/`.

## Useful Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `4200` |
| `npm start` | Start Vite dev server and open the browser |
| `npm run build` | Build production bundle configured for root `/` hosting |
| `npm run build:subpath` | Build production bundle configured for `/angular-ngrx-material-starter/` subpath hosting (also serves at `/`) |
| `npm run build:prod` | Alias for `npm run build:subpath` |
| `npm run preview` | Preview the built bundle with Vite's built-in preview server |
| `npm run server` | Serve `dist/angular-ngrx-material-starter` via Express (`projects/server/server.js`) |
| `npm run start:prod` | Run `npm run build:subpath` and start the Express static server |
| `npm run typecheck` | Run strict TypeScript typechecking (`tsconfig.app.json` and `tsconfig.node.json`) |
| `npm run lint` | Run ESLint flat config across `src/`, `e2e/`, `scripts/`, and `projects/server/` |
| `npm run format:test` | Verify Prettier formatting |
| `npm run format:write` | Format source, test, config, and server files with Prettier |
| `npm run check:i18n` | Validate strict JSON key parity across all 9 locales and 2 translation namespaces |
| `npm test` | Run Vitest unit and component tests (including server and i18n script tests) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run Vitest with V8 coverage reporting |
| `npm run test:e2e` | Run Playwright smoke suite against the Express static server |
| `npm run test:e2e:parity` | Run Playwright full migration parity suite against the Express static server |
| `npm run test:e2e:all` | Run all Playwright projects (`smoke` and `parity`) |
| `npm run ci` | Run the complete local verification pipeline (format, typecheck, lint, i18n check, Vitest, root & subpath builds, Playwright smoke & parity) |

## Features

- **4 Custom Material UI Themes + Auto Night Mode:** Default (Blue), Light, Dark (`BLACK-THEME`), and Nature themes with hourly automatic night mode (`21:00–07:00`).
- **9-Language Internationalization & RTL Support:** `en`, `de`, `sk`, `fr`, `es`, `pt-br`, `zh-cn`, `he`, and `ar` loaded from `public/assets/i18n/` and `public/assets/i18n/examples/`, with automatic `dir="rtl"` and Emotion RTL style caching for Hebrew (`he`) and Arabic (`ar`).
- **`localStorage` State Persistence (`ANMS-*`):** Hydrates and persists `ANMS-AUTH`, `ANMS-SETTINGS`, `ANMS-EXAMPLES.TODOS`, `ANMS-EXAMPLES.STOCKS`, `ANMS-EXAMPLES.BOOKS`, and `ANMS-EXAMPLES.FORM` via Redux Toolkit listener middleware.
- **Lazy-Loaded Routing & Auth Guard:** Code-split routes with `React.lazy` + `Suspense`, document title synchronization, and an `AuthGuard` protecting `/examples/authenticated`.
- **Notifications & Error Handling:** Centralized Redux snackbar notification queue supporting 5 severities (`default`, `info`, `success`, `warning`, `error`) and a top-level React `AppErrorBoundary`.

## Routes & Examples

- `/about` — Overview, quick-start commands, release notifications, and contributor links
- `/feature-list` — Stack cards with versions and documentation links
- `/settings` — Theme picker, language selector (including RTL), auto night mode, sticky header, and route animation toggles
- `/examples/todos` — Todo CRUD, filtering (`ALL` / `DONE` / `ACTIVE`), undo snackbar, and persistence
- `/examples/stock-market` — Mock Nasdaq quote lookup with middleware side effects, error state, and symbol persistence
- `/examples/theming` — Scoped parent/child theme inheritance with MUI `ThemeProvider`
- `/examples/crud` & `/examples/crud/:id` — Books CRUD using Redux Toolkit `createEntityAdapter` and route-driven selection
- `/examples/simple-state-management` — Lightweight user management using React Context + `useReducer`
- `/examples/form` — Validated form with Auto Save, Save/Send/Reset actions, password masking, and persistence
- `/examples/notifications` — Interactive trigger for all 5 snackbar severities
- `/examples/elements` — React 19 native Web Component (`<anms-counter-button>`) with Shadow DOM and custom events
- `/examples/authenticated` — Auth-guarded view redirecting unauthenticated visitors and immediately redirecting on sign-out

## Subpath Deployment & Static Server

`projects/server/server.js` is a standalone Express 5 static server with `compression` explicitly declared in `package.json`:

- Serves the Vite production output from `dist/angular-ngrx-material-starter` at both `/` and the configured subpath (`CONTEXT`, defaulting to `/angular-ngrx-material-starter`).
- Applies `compression()`, disables `X-Powered-By`, sets `Cache-Control: no-cache` on `index.html`, and applies `public, max-age=31536000, immutable` to hashed Vite assets.
- Provides SPA history fallback for `GET` and `HEAD` HTML requests so deep links such as `/examples/todos` and `/angular-ngrx-material-starter/examples/todos` return HTTP `200` with `index.html`, while missing static files (`.js`, `.css`, `.json`, etc.) return HTTP `404`.
- Configurable via `PORT` (default `4000`), `HOST`, and `CONTEXT` (default `/angular-ngrx-material-starter`).

## Stack

- **UI & Styling:** React 19, Material UI (MUI), Emotion (`@emotion/cache`, `stylis-plugin-rtl`)
- **State & Routing:** Redux Toolkit, React Redux, React Router
- **Internationalization:** `i18next`, `react-i18next`, `i18next-http-backend`
- **Build & Tooling:** Vite, TypeScript (`~5.9.3`), ESLint (flat config + `typescript-eslint`), Prettier
- **Testing:** Vitest, React Testing Library, Playwright
- **Production Static Server:** Express, `compression`

## Continuous Integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `master` and every pull request on Node.js 22:

1. `npm ci`
2. `npm run format:test`
3. `npm run typecheck`
4. `npm run lint`
5. `npm run check:i18n`
6. `npm test`
7. `npm run build` (root `/`)
8. `npm run build:subpath` (subpath `/angular-ngrx-material-starter/`)
9. `npm run test:e2e` and `npm run test:e2e:parity` (Playwright Chromium against `projects/server/server.js`)

## Project Metadata

- [License](./LICENSE)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Changelog](./CHANGELOG.md)
