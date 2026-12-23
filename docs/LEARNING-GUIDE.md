# Learning guide

Every topic with its exact steps. Generated from `src/features/learn/concepts.ts`; do not edit by hand (`npm run docs`).

Start the app, sign in as **Admin**, and use **Learning map > Start** to jump to any topic.

## JavaScript Essentials · Trupal

### Array methods, spread, groupBy

filter, map, reduce and toSorted build the dashboard numbers without changing the source array.

1. Go to Dashboard and note the "Coating" value in "Stock value by category".
2. Open Materials, choose category "Coating", press Edit on CT-001, add 100 to Stock, Save (Admin).
3. Return to Dashboard.

**You should see:** Coating value, Stock value and possibly "Low stock items" have changed, all recalculated from the list.

Screen `/` · Code [`src/shared/lib/format.ts`](../src/shared/lib/format.ts) (region `js-arrays`)

.NET view: Like LINQ: Where, Select, Aggregate, GroupBy.

### Mutation vs copy

Same reference means React skips the render.

1. In "Never mutate state" press "Mutate" twice.
2. Press "Force render".

**You should see:** Nothing changes until the forced render reveals two hidden items.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-mutation`)

### Closures and stale values

A function keeps the variables of the render that created it.

1. Press "Start stale" and wait 3 seconds.
2. Press "Start fixed", wait, press "Stop".

**You should see:** Stale stops at 1; fixed keeps counting.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-closure`)

## TypeScript Essentials · Nisarg

### Discriminated unions

One status field decides which other fields exist, so impossible states cannot be written.

1. On Dashboard, press "Refresh" on the exchange rates card.
2. Press F12, open Network, choose "Offline", press "Refresh" again.
3. Set Network back to "No throttling" and press "Retry".

**You should see:** Loading, then rates; offline shows an error with Retry; Retry brings the rates back.

Screen `/` · Code [`src/features/dashboard/useExchangeRates.ts`](../src/features/dashboard/useExchangeRates.ts) (region `union-state`)

.NET view: Like a closed record hierarchy with pattern matching.

### One typed function per endpoint

Generics give every response a type. Components never build URLs.

1. Press "Show code".
2. Compare each function with a controller action.

**You should see:** Every endpoint has one function with a typed result.

Screen `/materials` · Code [`src/features/materials/api.ts`](../src/features/materials/api.ts) (region `typed-api`)

### Generic DataTable, lists and keys

One table for any row type, with a stable key per row.

1. Look at the Materials table, then open Quotes.
2. Press "Show code".

**You should see:** One DataTable&lt;T&gt; component draws both tables with different columns.

Screen `/materials` · Code [`src/shared/ui/DataTable.tsx`](../src/shared/ui/DataTable.tsx) (region `generics`)

.NET view: List<T> style generics.

## React Fundamentals · Sumukh

### Components and typed props

Small functions that receive data and return UI.

1. Look at the four number boxes at the top of Dashboard.
2. Press "Show code" below.

**You should see:** One small Stat component with "label" and "value" props draws all four boxes.

Screen `/` · Code [`src/features/dashboard/DashboardPage.tsx`](../src/features/dashboard/DashboardPage.tsx) (region `props`)

### App wiring and providers

StrictMode, query cache, toasts and router are composed once at the root.

1. Press F12 and open Network (dev mode only).
2. Reload the page.
3. Press "Show code".

**You should see:** Query cache, toasts and router wrap the app; StrictMode is on top and runs effects twice in development.

Screen `/` · Code [`src/main.tsx`](../src/main.tsx) (region `providers`)

.NET view: Program.cs: register services and middleware.

### Forms: React Hook Form

The library tracks values, errors and submitting.

1. Press "Add material" (Admin).
2. Press "Save" without typing anything.

**You should see:** A message under each invalid field; no request is sent.

Screen `/materials` · Code [`src/features/materials/MaterialFormDialog.tsx`](../src/features/materials/MaterialFormDialog.tsx) (region `rhf-form`)

### Composition with children

Card provides the frame, the caller provides content.

1. Look at any lab box, then press "Show code".

**You should see:** Card draws the frame; each lab passes its own children.

Screen `/labs` · Code [`src/shared/ui/Card.tsx`](../src/shared/ui/Card.tsx) (region `composition`)

## React App Development · Tushar

### useEffect fetch with cleanup (public API)

async/await, res.ok check and AbortController calling open.er-api.com.

1. Press F12 and open the Network tab.
2. On Dashboard press "Refresh" on the rates card.

**You should see:** One real request to open.er-api.com appears.

Screen `/` · Code [`src/features/dashboard/useExchangeRates.ts`](../src/features/dashboard/useExchangeRates.ts) (region `effect-fetch`)

### Routing, params, nested and 404

URLs map to screens. Layout routes keep the header while the content changes.

1. Click the address bar, change the path to /nope and press Enter.
2. Click "Back to the dashboard".
3. Open Materials, click a code, then click the "Price history" tab.

**You should see:** A 404 screen; the address changes to /materials/{id}/history while the header stays.

Screen `/` · Code [`src/app/router.tsx`](../src/app/router.tsx) (region `routes`)

.NET view: Attribute routing, but in the browser.

### URL as state (useSearchParams)

Search, category, sort and page are in the address bar.

1. Choose category "Bolt" and click the "Price" column header.
2. Copy the address and open it in a new tab.
3. Press F5.

**You should see:** The same filtered, sorted list every time.

Screen `/materials` · Code [`src/features/materials/useListParams.ts`](../src/features/materials/useListParams.ts) (region `url-state`)

.NET view: [FromQuery] parameters.

### Debounce with a custom hook

The input stays instant; the API is called 300 ms after typing stops.

1. Open "API simulator" (top bar) and press "Clear log".
2. Type "plate" in the search box without pausing.
3. Count the request lines.

**You should see:** One request with search=plate, not five.

Screen `/materials` · Code [`src/shared/hooks/useDebounce.ts`](../src/shared/hooks/useDebounce.ts) (region `debounce`)

### Nested routes, Outlet and params

The layout loads the material; tabs render in the Outlet.

1. On this material, click "Price history", then "Notes".
2. Change the address to /materials/999 and press Enter.

**You should see:** Only the tab area changes; 999 shows "Material not found".

Screen `/materials/1` · Code [`src/features/materials/MaterialDetail.tsx`](../src/features/materials/MaterialDetail.tsx) (region `nested-routes`)

### Lazy initial state

The saved draft is read once, on first render.

1. Type a customer name and add one line.
2. Press F5.

**You should see:** The draft is still there.

Screen `/quotes/new` · Code [`src/features/quotes/QuoteBuilderPage.tsx`](../src/features/quotes/QuoteBuilderPage.tsx) (region `use-reducer`)

### useEffect to sync outside React

The draft is written to localStorage whenever it changes.

1. Add a line.
2. Press F12 > Application > Local storage and open "steeldesk-draft".
3. Change the quantity and look again.

**You should see:** The stored JSON follows the screen.

Screen `/quotes/new` · Code [`src/features/quotes/QuoteBuilderPage.tsx`](../src/features/quotes/QuoteBuilderPage.tsx) (region `effect-sync`)

### useRef vs useState

A ref is remembered but never redraws.

1. Press "ref + 1" five times.
2. Press "state + 1" once.

**You should see:** The screen stays at 0, then shows Ref 5 and State 1.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-ref`)

### Effect lifecycle

Cleanup runs before the next setup and on unmount.

1. Press "Mount".
2. Press "Change topic".
3. Press "Unmount".

**You should see:** setup, then cleanup before the next setup, then a final cleanup.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-effect`)

## API & Data Integration · Meet

### Access token + refresh token

A 401 triggers one shared refresh and one retry. The user notices nothing.

1. Open "API simulator" (top bar) and tick "Expire token on next request".
2. Press "Refetch screen" in the same panel.
3. Read "Requests (newest first)" from bottom to top.
4. Press F5.

**You should see:** 401, then POST /auth/refresh 200, then 200. After F5 you are still signed in.

Screen `/` · Code [`src/shared/api/client.ts`](../src/shared/api/client.ts) (region `refresh-token`)

.NET view: A DelegatingHandler on HttpClient.

### Where tokens live

Access token in memory only. A real API keeps the refresh token in an HttpOnly cookie (the fake server simulates it).

1. Press F12, open Application > Local storage > this site.
2. Look at every key.

**You should see:** No access token is stored. "mock-server-refresh-session" stands in for the server side HttpOnly cookie.

Screen `/` · Code [`src/shared/store/session.ts`](../src/shared/store/session.ts) (region `token-memory`)

### API service layer

One place adds the base URL, headers and token, and logs the call.

1. Open "API simulator" (top bar) and press "Clear log".
2. Change the Category filter.

**You should see:** One GET /materials line with its status; the URL and token were added by the client.

Screen `/materials` · Code [`src/shared/api/client.ts`](../src/shared/api/client.ts) (region `service-layer`)

.NET view: A typed HttpClient.

### Status codes and friendly errors

fetch does not throw on 404/500. We check res.ok and map ProblemDetails.

1. Open "API simulator" (top bar) and tick "Server down (every request 500)".
2. Change the Category filter to one you have not used yet.
3. Untick "Server down" and press "Retry" on the screen.

**You should see:** A readable "The server had a problem" message, then the rows.

Screen `/materials` · Code [`src/shared/api/client.ts`](../src/shared/api/client.ts) (region `api-client`)

.NET view: ProblemDetails from ASP.NET Core.

### Loading, error, empty, success

Every data screen answers all four.

1. Type zzz in the search box.
2. Clear the box. Open "API simulator" (top bar), tick "Return an empty material list", press "Refetch screen".
3. Untick it, tick "Server down", choose another category.

**You should see:** Empty message, empty message, then an error with Retry. Untick "Server down" afterwards.

Screen `/materials` · Code [`src/features/materials/MaterialsPage.tsx`](../src/features/materials/MaterialsPage.tsx) (region `four-states`)

### Permission-based UI

Hide actions and guard routes. The server still returns 403.

1. Press "Sign out" and sign in as Viewer.
2. Open Materials.
3. Type /quotes/new in the address bar.
4. Sign back in as Admin.

**You should see:** No Add/Edit/Delete buttons, no "New quote" menu, and a 403 message on the typed address.

Screen `/materials` · Code [`src/features/auth/useCan.tsx`](../src/features/auth/useCan.tsx) (region `permissions`)

.NET view: [Authorize(Policy = "...")].

### Zod: one schema, rules and type

The same schema validates the form and the fake server.

1. Press "Add material".
2. Type code "abc", price 1.234, stock -1 and press Save.

**You should see:** Messages for the code format, 2 decimals and negative stock.

Screen `/materials` · Code [`src/features/materials/types.ts`](../src/features/materials/types.ts) (region `zod-schema`)

.NET view: FluentValidation plus the DTO in one.

### Server validation on the right field

A 409 duplicate appears under the Code input.

1. Press "Add material".
2. Enter code PL-001, name "Test plate", price 5, stock 1.
3. Press Save.

**You should see:** "Code PL-001 already exists." appears under the Code box (409).

Screen `/materials` · Code [`src/features/materials/MaterialFormDialog.tsx`](../src/features/materials/MaterialFormDialog.tsx) (region `server-errors`)

.NET view: ModelState errors.

### Race condition and AbortController

Slow old answers must not overwrite new ones.

1. With "Abort stale requests" off, type ab quickly and wait 2 seconds.
2. Tick the box, clear the input, type ab again.

**You should see:** Off: screen shows results for "a". On: results for "ab".

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-race`)

## State & Server State · Vaibhav

### Derived state: compute, do not store

Totals are calculated during render from server data. There is one source of truth.

1. Note the "Materials" count on Dashboard.
2. Open Materials, press Delete on any row and confirm (Admin).
3. Return to Dashboard.

**You should see:** The count is one lower and the stock value dropped, with no refresh button.

Screen `/` · Code [`src/features/dashboard/DashboardPage.tsx`](../src/features/dashboard/DashboardPage.tsx) (region `derived-state`)

.NET view: A computed get-only property.

### Lifting state up

Two cards need the currency, so their parent owns it.

1. On Dashboard, change "Show money in" from USD to INR.

**You should see:** The two money boxes and the category chart change together. Counts do not.

Screen `/` · Code [`src/features/dashboard/DashboardPage.tsx`](../src/features/dashboard/DashboardPage.tsx) (region `lifting-state`)

### Global client state (Zustand)

Theme and your learning progress are client state shared by far-apart components.

1. Press the moon/sun button in the top bar.
2. Reload the page (F5).

**You should see:** The chosen theme is still active.

Screen `/` · Code [`src/shared/store/preferences.ts`](../src/shared/store/preferences.ts) (region `zustand`)

.NET view: A singleton service with change notification.

### useQuery: cache, cancel, keep old data

Server data is cached by key. The old page stays while the next one loads.

1. Open "API simulator" (top bar) and set Latency to 2000 ms.
2. Press "Next" under the table.
3. When page 2 has loaded, press "Previous".

**You should see:** Going to page 2 dims the old rows (no blank spinner). Going back is instant.

Screen `/materials` · Code [`src/features/materials/queries.ts`](../src/features/materials/queries.ts) (region `use-query`)

.NET view: IMemoryCache with expiry, per query.

### Query keys and invalidation

The key is the cache address. Put every input of the request in it.

1. Open "API simulator" (top bar) and press "Clear log".
2. Press Edit on a row, change the price, Save (Admin).

**You should see:** PUT, then a new GET /materials: invalidating ["materials"] refreshed the list.

Screen `/materials` · Code [`src/features/materials/queries.ts`](../src/features/materials/queries.ts) (region `query-keys`)

### useMutation for writes

POST/PUT/DELETE, then invalidate so lists refetch.

1. Open "API simulator" (top bar) and press "Clear log".
2. Press "Add material", enter PL-090, "Demo plate", price 2.5, stock 10, Save.
3. Search PL-090, then press Delete on it.

**You should see:** POST 201 then GET; DELETE 204 then GET.

Screen `/materials` · Code [`src/features/materials/queries.ts`](../src/features/materials/queries.ts) (region `use-mutation`)

### Context (and prop drilling avoided)

Any component can show a toast through context.

1. Edit any row and press Save (Admin).

**You should see:** A "Material updated" message appears bottom right and disappears.

Screen `/materials` · Code [`src/shared/ui/Toast.tsx`](../src/shared/ui/Toast.tsx) (region `context`)

.NET view: Dependency injection for a UI service.

### Per-query cache tuning

Price history never changes, so staleTime is Infinity.

1. Open "API simulator" (top bar) and press "Clear log".
2. Click "Price history", then "Overview", then "Price history" again.

**You should see:** At most one /history request.

Screen `/materials/1` · Code [`src/features/materials/MaterialDetail.tsx`](../src/features/materials/MaterialDetail.tsx) (region `dependent-query`)

### useReducer and immutable updates

Actions describe what happened; one pure function decides the next state.

1. Choose a material in "Add material" (Admin).
2. Add a second one.
3. Change a quantity and drag the Margin slider.

**You should see:** Lines, cost, margin and total update; choosing the same material twice adds nothing.

Screen `/quotes/new` · Code [`src/features/quotes/quoteReducer.ts`](../src/features/quotes/quoteReducer.ts) (region `reducer`)

.NET view: Command + handler.

### Optimistic update with rollback

The status changes at once; if the server refuses, it rolls back.

1. Open "API simulator" (top bar) and set Latency to 2000 ms.
2. Change the Status of any quote.
3. Tick "Server down", change another status, then untick it.

**You should see:** The first changes at once. The second changes, then returns with "Rolled back".

Screen `/quotes` · Code [`src/features/quotes/api.ts`](../src/features/quotes/api.ts) (region `optimistic`)

### State is a snapshot

Updater functions read the latest value.

1. In "State is a snapshot" press "Broken +3".
2. Press "Fixed +3".

**You should see:** Broken adds 1, fixed adds 3.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-snapshot`)

## Quality & Performance · Sarvesh

### useMemo for a calculation

Totals recalculate only when lines or margin change.

1. Add two lines.
2. Type in the Customer box and watch the Summary card.
3. Change a quantity.

**You should see:** Totals change only for quantity or margin, never for the name.

Screen `/quotes/new` · Code [`src/features/quotes/QuoteBuilderPage.tsx`](../src/features/quotes/QuoteBuilderPage.tsx) (region `use-memo`)

### React.memo and render counts

Only the edited row re-renders.

1. Add two lines and note both "renders" numbers.
2. Change the quantity of the first line only.

**You should see:** Only the first number goes up (by 2 in dev mode because of StrictMode).

Screen `/quotes/new` · Code [`src/features/quotes/QuoteBuilderPage.tsx`](../src/features/quotes/QuoteBuilderPage.tsx) (region `memo-row`)

### Pure functions and unit tests (AAA)

Money logic lives outside components so it is easy to test.

1. In a terminal in the project folder run: npm test
2. Press "Show code".

**You should see:** All tests pass; this one reads Arrange, Act, Assert.

Screen `/quotes/new` · Code [`src/test/quote.test.ts`](../src/test/quote.test.ts) (region `aaa-test`)

.NET view: xUnit [Fact] with Arrange, Act, Assert.

### Lazy loading and code splitting

Labs and Build & ship are separate chunks.

1. Run npm run build, then npm run preview and open http://localhost:4180.
2. Press F12 > Network, sign in, then click "Labs" the first time.

**You should see:** A separate LabsPage file downloads only now.

Screen `/labs` · Code [`src/app/router.tsx`](../src/app/router.tsx) (region `lazy`)

### useCallback identity

memo only helps if props keep the same identity.

1. Press "Re-render parent" three times with the box off.
2. Tick "Use useCallback" and press it three more times.

**You should see:** The child render count climbs, then stops after the first press.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-callback`)

### Core Web Vitals

LCP, INP and CLS measured in your browser.

1. Click a few buttons on this screen.
2. Read the "Core Web Vitals" card.

**You should see:** INP gets a value; compare each with the good limits.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-vitals`)

## Production · MS Shaikh

### Measure-first performance ticket

Measure, fix with constraints, measure again.

1. With the fix off, type "part 12" and note the milliseconds.
2. Tick "Apply useDeferredValue + memo".
3. Clear the box and type it again.

**You should see:** The keystroke time is lower; that is your before/after evidence.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-typing`)

### Runtime config: build once, deploy many

config.js is read when the app starts. A missing value fails loudly.

1. Open public/config.js, set ENVIRONMENT to "qa", save.
2. Reload this screen.
3. Change it back to "local".

**You should see:** "Environment" shows qa without any rebuild.

Screen `/ship` · Code [`src/config/runtime.ts`](../src/config/runtime.ts) (region `runtime-config`)

.NET view: appsettings.{Environment}.json.

### Why config.js is a plain script tag

It is not bundled or hashed, so it can be replaced per environment.

1. Run npm run build.
2. Open the dist folder.

**You should see:** config.js keeps its name; other scripts have hashes in theirs.

Screen `/ship` · Code [`index.html`](../index.html) (region `config-tag`)

### Cache-Control rules

Hashed files cache for a year; fixed names use no-cache.

1. Press "Check headers" in "Deploy checks".
2. For real values run the Docker image (see README) and press it there.

**You should see:** Docker/nginx: assets get max-age=31536000, index.html and config.js get no-cache.

Screen `/ship` · Code [`nginx.conf`](../nginx.conf) (region `cache`)

### SPA deep-link fallback

Unknown paths return index.html.

1. Click the /materials/3 link in "Deploy checks".
2. Press F5.

**You should see:** The same screen loads again instead of a 404.

Screen `/ship` · Code [`nginx.conf`](../nginx.conf) (region `fallback`)

.NET view: MapFallbackToFile("index.html").

### Docker two-stage build

Node builds, nginx serves. Node is not in the final image.

1. Start Docker Desktop.
2. Run: docker build -t steeldesk .
3. Run: docker run --rm -p 8080:80 steeldesk
4. Open http://localhost:8080

**You should see:** The app runs from nginx with no Node inside.

Screen `/ship` · Code [`Dockerfile`](../Dockerfile) (region `docker`)

### Team workflow and conventions

Written rules the whole team follows, from ticket to review.

1. Read the "Team workflow" card.
2. Tick all seven questions.

**You should see:** "Ready to merge. You own it." appears.

Screen `/ship` · Code [`CONTRIBUTING.md`](../CONTRIBUTING.md) (region `rules`)

## Added: not covered in any session

### Portal modal, refs and focus

createPortal, Escape to close, focus moved in and given back.

1. Press "Add material".
2. Press Tab repeatedly.
3. Press Escape.

**You should see:** Focus stays inside the dialog; Escape closes it and focus returns to the button.

Screen `/materials` · Code [`src/shared/ui/Modal.tsx`](../src/shared/ui/Modal.tsx) (region `modal`)

### Accessibility with useId

Labels and error messages are linked to their inputs.

1. Press "Add material".
2. Click the word "Name" (the label).

**You should see:** The Name input receives the cursor.

Screen `/materials` · Code [`src/shared/ui/Field.tsx`](../src/shared/ui/Field.tsx) (region `a11y`)

### Two people edit the same record

An If-Match version stops the second save from silently overwriting the first, like RowVersion in EF Core.

1. Open Materials in two browser tabs (Admin).
2. In both tabs press Edit on PL-001.
3. In tab 1 change the price and Save.
4. In tab 2 change the name and Save.

**You should see:** Tab 2 gets "Someone else changed this material"; nothing is overwritten.

Screen `/materials` · Code [`src/mocks/handlers.ts`](../src/mocks/handlers.ts) (region `concurrency`)

.NET view: DbUpdateConcurrencyException.

### React 19: useActionState + useOptimistic

A note appears before the server answers and vanishes if it fails.

1. Open "API simulator" (top bar) and set Latency to 2000 ms.
2. Open the "Notes" tab, type "Checked" and press "Add note".
3. Tick "Server down", add another note, then untick it.

**You should see:** The first note shows "(sending…)" at once. The second disappears, shows an error and keeps your text.

Screen `/materials/1` · Code [`src/features/materials/MaterialDetail.tsx`](../src/features/materials/MaterialDetail.tsx) (region `react19-actions`)

### Error boundaries

A rendering crash is contained instead of blanking the app.

1. Scroll to the "Error boundary" card and press "Crash this card".
2. Press "Reset".

**You should see:** Only that card shows the error; everything else keeps working.

Screen `/labs` · Code [`src/shared/ui/ErrorBoundary.tsx`](../src/shared/ui/ErrorBoundary.tsx) (region `error-boundary`)

.NET view: Exception handling middleware.

### Security: XSS

React escapes text. Raw HTML removes that protection.

1. Tick "Use dangerouslySetInnerHTML".
2. Untick it.

**You should see:** Ticked: the injected code runs. Unticked: it is shown as harmless text.

Screen `/labs` · Code [`src/features/labs/LabsPage.tsx`](../src/features/labs/LabsPage.tsx) (region `lab-xss`)
