# SteelDesk · React + TypeScript learning POC

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-149eca)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Node 20.19+](https://img.shields.io/badge/Node-20.19%2B-5fa04e)

A small **steel material price and quoting app** that teaches every topic of our React micro-session series by letting you *do* it.
All business data is fake. No backend, database or account is needed.

![Dashboard](docs/images/dashboard.png)

## Contents

1. [Quick start](#quick-start)
2. [System requirements](#system-requirements)
3. [Commands](#commands)
4. [Configuration](#configuration)
5. [How to learn with the app](#how-to-learn-with-the-app)
6. [Use cases, step by step](#use-cases-step-by-step)
7. [Topics covered](#topics-covered)
8. [Architecture](#architecture)
9. [Technical overview](#technical-overview)
10. [Fake API reference](#fake-api-reference)
11. [Connect a real API](#connect-a-real-api)
12. [Testing and CI](#testing-and-ci)
13. [Docker](#docker)
14. [Push to your GitHub repository](#push-to-your-github-repository)
15. [Troubleshooting](#troubleshooting)
16. [Known limits](#known-limits)

## Quick start

```powershell
npm ci
```

```powershell
npm run dev
```

Open <http://localhost:5180> and press **Sign in as Admin**. No password.

| Role | Can do |
|---|---|
| Admin | Everything: add, edit, delete, create quotes, change status |
| Viewer | Read only (used to demonstrate permissions) |

## System requirements

| Need | Version | Notes |
|---|---|---|
| Node.js | **20.19 or newer**, 22 LTS recommended | `node -v`. `.nvmrc` pins 22. |
| npm | 10 or newer | Installed with Node |
| Browser | Current Edge, Chrome or Firefox | |
| Git | Any recent | Only to clone or push |
| Docker Desktop | Optional | Only for the nginx image |
| OS | Windows, macOS or Linux | |
| Internet | For `npm ci`, and the exchange-rate card | Everything else works offline |

Ports used: **5180** (dev), **4180** (preview and browser tests), **8080** (Docker example).

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install exactly what `package-lock.json` says |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type check, then production build into `dist/` |
| `npm run preview` | Serve `dist/` on <http://localhost:4180> (build first) |
| `npm run lint` | oxlint, including the Rules of Hooks |
| `npm run typecheck` | TypeScript only |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against the production build |
| `npm run check` | lint + tests + build. Run before every commit |
| `npm run docs` | Regenerate `docs/LEARNING-GUIDE.md` after editing topics |

The first time you run the browser tests, download a browser:

```powershell
npx playwright install chromium
```

On Windows you can use the Edge you already have instead:

```powershell
$env:PW_CHANNEL = 'msedge'; npm run test:e2e
```

## Configuration

One file, read when the app starts: [`public/config.js`](public/config.js) (`dist/config.js` after a build). Edit and reload; **no rebuild**.

| Setting | Default | Meaning |
|---|---|---|
| `ENVIRONMENT` | `local` | Shown on *Build & ship* |
| `API_BASE_URL` | `/api` | Required. If empty the app shows a clear error |
| `USE_MOCK_API` | `true` | `true`: built-in fake server. `false`: call a real API |
| `RATES_URL` | `https://open.er-api.com/v6/latest/USD` | Free public API, no key |

Never put secrets here or anywhere in browser code: users can read all of it.

## How to learn with the app

1. **Learning map** (top menu) lists every topic by session.
2. Point at **ⓘ** to read the exact steps and what you should see. Click to keep them open.
3. Press **Start**: the right screen opens with the topic expanded in the side panel.
4. Do the steps, open **Show code** if you want it, then tick **I understood this**.

On any screen, **Explain this screen** shows the same topics. **API simulator** lets you force latency, errors, an expired token or an empty list, and shows each request.

| Learning map | Explain panel |
|---|---|
| ![Learning map](docs/images/learning-map.png) | ![Explain panel](docs/images/explain-panel.png) |

Full list of every topic with steps: **[docs/LEARNING-GUIDE.md](docs/LEARNING-GUIDE.md)**.

## Use cases, step by step

Sign in as **Admin** unless stated. "Simulator" means the **API simulator** button in the top bar.
To start again from the original data: Simulator > **Reset data**.

### 1. Add, edit and delete a material (CRUD)

1. Materials > **Add material**: code `PL-090`, name `Demo plate`, price `2.50`, stock `10` > **Save**.
2. Search `PL-090`. It shows `$2.50 / lb`.
3. Open Dashboard: Materials = **26**, Stock value = **$204,030.00** (from fresh data).
4. Back to Materials, **Edit** PL-090: price `4`, stock `100` > **Save**. Press F5: the change is still there.
5. **Delete** PL-090 and confirm. Dashboard returns to **25** and **$204,005.00**.

Code: [`MaterialsPage.tsx`](src/features/materials/MaterialsPage.tsx), [`queries.ts`](src/features/materials/queries.ts)

```ts
export function useSaveMaterial(material?: Material) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: MaterialInput) =>
      material ? materialsApi.update(material.id, input, material.updatedAt) : materialsApi.create(input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: materialKeys.all }),
  })
}
```

### 2. Validation and duplicate codes

1. **Add material** > **Save** with empty fields: each field explains what is wrong.
2. Enter `abc`, price `1.234`, stock `-1`: format, decimal and negative messages.
3. Enter code `PL-001` with valid values: **Code PL-001 already exists** (HTTP 409).

Codes are upper-cased and trimmed. One Zod schema serves the form and the server: [`types.ts`](src/features/materials/types.ts).

### 3. Search, filter, sort and page

1. Choose category **Bolt**, click the **Price** header.
2. Copy the address into a new tab: same view.
3. Type `plate`: one request after you stop typing (check the Simulator log).

### 4. Create a quote

1. **New quote**: customer `Test Co-op`.
2. Add `PL-001`, quantity `1000`. Add `BT-001`, quantity `10`.
3. Summary shows cost **$679.00**, margin 18% **$122.22**, total **$801.22**.
4. **Save quote**. It appears in Quotes as `Q-1045` (on fresh data).

Money is added in whole cents so lines and totals always agree:

```ts
const cents = (amount: number) => Math.round((amount + Number.EPSILON) * 100)
```

### 5. Change status, with rollback

1. **Quotes**: change a status. It changes immediately and survives F5.
2. Simulator > **Server down**, change another: it snaps back with **Rolled back**. Untick afterwards.

### 6. A draft that went out of date

1. New quote: add `PL-001`, do not save.
2. Materials: change the price of PL-001.
3. Return to New quote: **Price changed**, Save is disabled until you press **Use current prices**.
4. Delete PL-001 and return: the draft tells you to remove that line.

### 7. Two people editing the same record

1. Open Materials in two tabs and press **Edit** on PL-001 in both.
2. Save in the first, then in the second: **Someone else changed this material**. Nothing is overwritten.

### 8. Permissions

Sign out, sign in as **Viewer**: no add, edit, delete or New quote; typing `/quotes/new` gives 403.

### 9. Failures and sessions

| Simulator switch | What you see |
|---|---|
| Fail ONE request | Reads retry once and recover silently; writes show the error |
| Server down | Readable error with **Retry**; data already on screen stays |
| Expire token | Log shows 401, refresh, 200. You notice nothing |
| Empty list | The empty state |
| Latency 2000 ms | Loading states, dimmed table, optimistic updates |

### 10. Dev vs production, deployment, team workflow

Open **Build & ship**: build mode, config, cache headers, deep-link check, and the seven questions to answer before merging.

## Topics covered

| Session | Topics | Where |
|---|---|---|
| JavaScript (Trupal) | arrays, spread, closures, immutability, async/await | Dashboard, Labs |
| TypeScript (Nisarg) | unions, discriminated unions, generics, inferred types | API layer, table, reducer |
| React fundamentals (Sumukh) | components, props, state, forms, composition | every screen |
| App development (Tushar) | hooks, effects, custom hooks, routing, project structure | `src/features` |
| API and data (Meet) | service layer, status codes, validation, auth, permissions | `src/shared/api` |
| State (Vaibhav) | TanStack Query, Zustand, context, reducer, URL, optimistic | Materials, Quotes |
| Quality (Sarvesh) | testing pyramid, memo, lazy loading, Web Vitals | tests, Labs |
| Production (MS Shaikh) | build, runtime config, caching, Docker, team workflow | Build & ship |
| Added | error boundary, portal, accessibility, XSS, concurrency, React 19 actions | across the app |

## Architecture

```mermaid
flowchart LR
  UI[Screens<br/>features/*] --> Q[TanStack Query<br/>server state]
  UI --> Z[Zustand / Context / URL<br/>client state]
  Q --> C[API client<br/>token, refresh, errors]
  C -->|USE_MOCK_API true| M[MSW fake server<br/>localStorage database]
  C -->|false| R[Real API]
  UI -->|exchange rates| P[open.er-api.com]
```

```
src/
  app/        router, layout, API simulator
  config/     runtime configuration
  features/   one folder per feature (auth, dashboard, materials, quotes, labs, ship, learn)
  shared/     API client, stores, hooks, reusable UI
  mocks/      fake server, seed data, simulation switches
  test/       unit and integration tests
e2e/          browser tests
docs/         learning guide and screenshots
```

Team conventions are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Technical overview

The choices behind the app: what was used, how, and why. Everyday basics (components, props, `useState`) are left out.

### Packages

| Package | Used for | Why this one |
|---|---|---|
| Vite 8 | dev server, production build, vendor code splitting | fast, little configuration for TypeScript and React |
| TypeScript 5.9 (strict) | type checking with `tsc --noEmit` | Vite strips types but does not check them |
| React Router 7 | nested routes, URL params, layout route | version 8 needs a newer Node than this project's minimum |
| TanStack Query 5 | server data: caching, retry, cancellation, optimistic updates | replaces hand-written loading and caching code |
| Zustand 5 | client state: session, preferences (persisted), request log | small, no provider, selector subscriptions |
| React Hook Form + Zod 4 | forms and validation | one schema validates the form and the fake server, and gives the type |
| MSW 2 | fake REST API | the app makes real `fetch` calls, so a real API needs no code change |
| web-vitals | LCP, INP and CLS in the browser | the standard measurement library |
| Vitest, Testing Library, jsdom | unit and integration tests | shares the Vite config |
| Playwright | browser tests on the production build | real browser, several tabs, service worker control |
| oxlint | linting, including the hooks rules | very fast |

### API calls

| Topic | How it is done | Code |
|---|---|---|
| One client | app API calls go through `api<T>()`: base URL, token, JSON, errors | `src/shared/api/client.ts` |
| Errors | ASP.NET-style `ProblemDetails` mapped to `ApiError` with readable messages and field errors | `src/shared/api/errors.ts` |
| Token refresh | access token in memory only; on 401 one shared refresh runs, then the call is retried once | `src/shared/api/client.ts` |
| Retry | queries retry once, never for 4xx | `src/main.tsx` |
| Cancellation | TanStack Query passes an `AbortSignal` into each read | `src/features/*/api.ts` |
| Concurrency | updates send `If-Match` with the record version; a stale write gets 409 | `src/mocks/handlers.ts` |
| Public API | exchange rates with plain `fetch`, an 8 s timeout and abort on unmount | `src/features/dashboard/useExchangeRates.ts` |
| Fake server | MSW service worker, with an in-page fallback when the worker is blocked or stopped | `src/mocks/start.ts` |
| Fake database | seeded data saved in `localStorage`, re-read on each call so two tabs stay consistent | `src/mocks/db.ts` |

In the demo, the server side of the refresh session is kept in `localStorage`. A real API should use an HttpOnly cookie.

### React and state techniques

| Technique | Where |
|---|---|
| Filters, sort and page kept in the URL; the old page stays visible while the next loads | Materials list |
| `useOptimistic` and `useActionState` | material notes |
| Optimistic update with rollback (`onMutate`) | quote status |
| `useReducer` with a saved draft that is checked against current prices | quote builder |
| `memo`, `useDeferredValue`, lazy-loaded routes | quote lines, Labs, router |
| Error boundary, portal dialog, `aria-live` notifications | shared UI |
| Money calculated in whole cents to avoid rounding drift | `src/features/quotes/quoteMath.ts` |

### Testing approach

| Level | What it proves | Command |
|---|---|---|
| Unit | quote math and reducer rules | `npm test` |
| Integration | screens and API client against the same MSW handlers as the app | `npm test` |
| File snapshot | `docs/LEARNING-GUIDE.md` matches the topic list in code | `npm run docs` to update |
| Browser | data accuracy, two-tab conflicts, permissions, outage recovery, stopped service worker | `npm run test:e2e` |

The API simulator panel creates the hard cases on demand: latency, one failed call, server down, expired token and empty list.

### Build and delivery

| Topic | How it is done |
|---|---|
| Runtime config | `public/config.js` is read at startup, so one build serves every environment |
| Code samples in the app | cut from the real source files between `#region` markers, so they cannot go stale |
| Caching | hashed assets cached for a year; `index.html` and `config.js` use `no-cache` (`nginx.conf`) |
| Container | two-stage Docker build: Node builds, nginx serves |
| CI | GitHub Actions: checks on Node 20, 22 and 24, `npm audit`, browser tests, Docker smoke test |

## Fake API reference

Base path `API_BASE_URL`. Errors use the ASP.NET `ProblemDetails` shape. All routes except `/auth/*` need `Authorization: Bearer <token>`.

| Method and path | Body / query | Success | Errors |
|---|---|---|---|
| `POST /auth/login` | `{ username: "admin" \| "viewer" }` | token and user | 401 |
| `POST /auth/refresh` | | token and user | 401 |
| `POST /auth/logout` | | 204 | |
| `GET /materials` | `search, category, sort, dir, page, pageSize` | paged list | 401 |
| `GET /materials/all` | | array | 401 |
| `GET /materials/{id}` | | material | 404 |
| `GET /materials/{id}/history` | | 6 price points | 404 |
| `GET`, `POST /materials/{id}/notes` | `{ text, author }` | list / 201 | 400, 404 |
| `POST /materials` | material | 201 | 400, 403, 409 |
| `PUT /materials/{id}` | material, header `If-Match: <updatedAt>` | material | 400, 403, 404, 409 |
| `DELETE /materials/{id}` | | 204 | 403, 404 |
| `GET /quotes` | | array | 401 |
| `POST /quotes` | `{ customer, marginPct, lines[] }` | 201 | 400, 403, 409 |
| `PATCH /quotes/{id}` | `{ status }` | 204 | 400, 403, 404 |

The fake database lives in your browser's `localStorage`, so changes survive a reload. Simulator > **Reset data** restores it.

## Connect a real API

Only if you want to replace the fake server.

1. Implement the routes above (for example with a .NET minimal API).
2. Allow the app's origin in CORS, including the `Authorization` and `If-Match` headers.
3. In `public/config.js` set `USE_MOCK_API: false` and `API_BASE_URL: 'https://your-host/api'`.
4. Keep the refresh token in an `HttpOnly` cookie, and add `credentials: 'include'` in [`client.ts`](src/shared/api/client.ts) if the API is on another origin.

The API simulator switches affect only the fake server.

## Testing and CI

| Level | Tool | Files |
|---|---|---|
| Unit | Vitest | `src/test/quote.test.ts` |
| Integration | Testing Library + MSW | `src/test/materials.test.tsx`, `api.test.ts` |
| Browser | Playwright | `e2e/*.spec.ts` (CRUD, accuracy, concurrency, permissions, rollback) |

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and every pull request:

1. lint, tests, build and `npm audit` on Node 20, 22 and 24
2. browser tests in Chromium (report uploaded if they fail)
3. Docker build, then a check of the deep link and cache headers

## Docker

```powershell
docker build -t steeldesk .
```

```powershell
docker run --rm -p 8080:80 steeldesk
```

Open <http://localhost:8080>. To change configuration without rebuilding, mount your own file:

```powershell
docker run --rm -p 8080:80 -v "${PWD}/public/config.js:/usr/share/nginx/html/config.js" steeldesk
```

## Push to your GitHub repository

To publish your own copy:

1. On GitHub create an empty repository (no README, no .gitignore).
2. In the project folder:

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git commit -m "SteelDesk React TypeScript POC"
```

```powershell
git remote add origin https://github.com/<your-account>/<repo>.git
```

```powershell
git push -u origin main
```

3. Open the **Actions** tab and wait for the three jobs to pass.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| PowerShell: *running scripts is disabled on this system* | Use `npm.cmd run dev`, or allow scripts for your user: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `npm ci` fails with *Unsupported engine* or syntax errors | Node is too old. Install Node 22 LTS, reopen the terminal |
| `npm ci` says the lock file is out of sync | You changed `package.json`. Run `npm install` once and commit the lock file |
| `npm ci` cannot download (proxy, certificate) | `npm config get registry`; set your company proxy or registry |
| *Port 5180 is in use* | Vite picks the next port; use the address it prints. To find the owner: `Get-NetTCPConnection -LocalPort 5180` |
| Blank page after double-clicking `dist/index.html` | It must be served over HTTP: `npm run preview` |
| *API address is not configured* | Set `API_BASE_URL` in `config.js` and reload |
| Login says *Not found* | `USE_MOCK_API` is `false` but no API answers at `API_BASE_URL` |
| *Unexpected token `<` ... is not valid JSON* | An `/api` call reached the web server, which answered with a page. In mock mode the app now recovers by itself (reload once if you have an old tab open). With `USE_MOCK_API: false`, check that `API_BASE_URL` points to your API |
| Console: *Service worker unavailable* | Private mode or an embedded browser. The app still works; requests just do not appear in DevTools > Network |
| Old behaviour after updating | DevTools > Application > Service workers > **Unregister**, then reload |
| Odd or old data | Simulator > **Reset data**, or clear the site's storage |
| Exchange-rate card shows an error | No internet, or a proxy blocks `open.er-api.com`. Nothing else is affected |
| Browser tests: *Executable doesn't exist* | `npx playwright install chromium`, or set `PW_CHANNEL=msedge` |
| Browser tests: *port 4180 is already used* | Stop your `npm run preview` |
| `docker` cannot connect | Start Docker Desktop |
| CI badge shows nothing | It appears after the first run on GitHub |
| Editor shows type errors but `npm run typecheck` passes | In VS Code: *TypeScript: Select TypeScript Version* > **Use Workspace Version** |

Still stuck? Run `npm run check` and read the first error.

## Known limits

This is a learning POC, not a production system:

- Authentication is simulated: the "refresh token" is a flag in `localStorage`, and the fake server trusts the token it issued.
- The database is per browser.
- No real .NET API is included; the contract above describes it.
- No localisation: English and USD (other currencies are display conversions on the dashboard).
