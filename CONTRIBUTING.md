# Team rules for this repo

<!-- #region rules -->
## Stack
React 19, TypeScript (strict), Vite, React Router, TanStack Query, Zustand, React Hook Form + Zod, MSW, Vitest.

## Rules
- Feature folders: `src/features/<name>/`. Promote to `src/shared/` only when 2+ features use it.
- No `fetch` in components. API calls go through `src/shared/api/client.ts`.
  Exceptions, on purpose: the external rates hook and the cache-header check on Build & ship.
- Server data lives in TanStack Query. Never copy it into Zustand or Context.
- Filters, sort and page live in the URL.
- Every data screen handles loading, error, empty and success.
- Configuration comes from `public/config.js`. No secrets in browser code.
- Do not add a dependency without saying why.

## Workflow
Define > Plan > Code > Verify > Review. "Done" means `npm run check` passes and you tried the screen.
<!-- #endregion rules -->
