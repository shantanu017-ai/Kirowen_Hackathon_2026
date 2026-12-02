# NecroLink — Tasks

> Version 1.0 · Kiroween 2026 Hackathon  
> Ordered by dependency. Each task is independently completable within ~1–3 hours.

---

## Phase 0 — Repo & Tooling Bootstrap

### T-00 · Initialise monorepo
**Goal**: Working pnpm workspace with three packages and shared TypeScript config.

**Steps**:
1. `git init necrolink && cd necrolink`
2. Create `pnpm-workspace.yaml` listing `packages/*`
3. Create `package.json` at root with `dev`, `build`, `typecheck`, `lint`, `test` scripts using `concurrently` and `pnpm -r`
4. Create `tsconfig.base.json` with `strict: true`, `moduleResolution: bundler`, `target: ES2022`
5. Scaffold `packages/shared`, `packages/client`, `packages/server` with their own `package.json` and `tsconfig.json` extending base
6. Add `.gitignore` (node_modules, dist, .env, data/)
7. Add `LICENSE` (MIT)
8. `git commit -m "chore: initialise monorepo"`

**Done when**: `pnpm install` succeeds; `pnpm -r typecheck` runs (zero files, zero errors).

---

### T-01 · Kiro configuration
**Goal**: `.kiro` directory is fully configured and committed.

**Steps**:
1. Create `.kiro/steering/design-system.md` — paste design token section from `docs/design.md`; add instruction "Always use these tokens. Never introduce new colour values."
2. Create `.kiro/steering/architecture.md` — paste layer rules from `docs/tech.md` §2; add "All LLM calls must route through the backend only."
3. Create `.kiro/hooks/on-save.json` (typecheck + lint)
4. Create `.kiro/hooks/on-commit.json` (test suite)
5. Create `.kiro/agents/archivist.md` with role, available MCP tools, and output schema
6. Create `.kiro/settings/mcp.json` with wayback server config (can point to placeholder until T-11)
7. Verify `.kiro` is NOT in `.gitignore`
8. `git commit -m "chore: add kiro configuration"`

**Done when**: Kiro reads steering on file edit; hooks execute without errors (even if `typecheck` command is a no-op stub at this stage).

---

### T-02 · Shared types package
**Goal**: `@necrolink/shared` exports all types consumed by client and server.

**Steps**:
1. Create `packages/shared/src/types.ts` — full contents as specified in `docs/tech.md` §3.2
2. Create `packages/shared/src/constants.ts`:
   ```typescript
   export const WAYBACK_AVAILABILITY = 'https://archive.org/wayback/available';
   export const WAYBACK_CDX = 'https://web.archive.org/cdx/search/cdx';
   export const WAYBACK_FETCH_BASE = 'https://web.archive.org/web';
   export const WAYBACK_MIN_DELAY_MS = 500;
   ```
3. Create `packages/shared/src/utils.ts` — `normaliseUrl`, `parseDomain`, `truncateUrl` (pure functions, unit-testable)
4. Create `packages/shared/src/index.ts` — re-export everything
5. Add Vitest, write unit tests for `normaliseUrl` and `parseDomain`
6. `pnpm --filter shared test` → pass

**Done when**: Client and server can `import type { LinkRecord } from '@necrolink/shared'` without errors.

---

## Phase 1 — Backend Core

### T-03 · Express server scaffold
**Goal**: Running Express server with health endpoint and middleware.

**Steps**:
1. Install `express`, `cors`, `helmet`, `morgan`, `dotenv`, `better-sqlite3`, `undici` and their `@types/*`
2. Create `src/index.ts` — boot Express on `PORT` env var (default 3001), mount `cors()`, `helmet()`, `express.json()`, request logger
3. Add `GET /health` → `{ ok: true, ts: Date.now() }`
4. Create `src/middleware/errorHandler.ts` — catch all thrown errors, return `{ error: message }` JSON with correct status
5. `pnpm --filter server dev` → server starts; `curl localhost:3001/health` returns 200

**Done when**: Server starts, health endpoint responds, unhandled promise rejections are caught.

---

### T-04 · Database schema & migrations
**Goal**: SQLite schema for `links` table; migration runs on startup.

**Steps**:
1. Create `src/db/schema.ts`:
   ```sql
   CREATE TABLE IF NOT EXISTS links (
     id TEXT PRIMARY KEY,
     originalUrl TEXT NOT NULL,
     normalisedUrl TEXT NOT NULL UNIQUE,
     status TEXT NOT NULL DEFAULT 'pending',
     httpStatus INTEGER,
     finalUrl TEXT,
     checkedAt TEXT,
     snapshotUrl TEXT,
     snapshotCapturedAt TEXT,
     restoredTitle TEXT,
     restoredSummary TEXT,
     restoredKeyPoints TEXT,  -- JSON array stored as text
     restoredCategory TEXT,
     restoredAt TEXT,
     sourceSnapshotUrl TEXT,
     createdAt TEXT NOT NULL
   );
   ```
2. Create `src/db/migrate.ts` — runs schema on startup using `better-sqlite3`
3. Create `src/db/queries.ts` — prepared statements: `insertLink`, `updateLinkStatus`, `updateSnapshot`, `updateRestored`, `getLinkById`, `getAllLinks`, `searchLinks`
4. Call `migrate()` from `src/index.ts` before server starts

**Done when**: SQLite file is created in `data/`; `insertLink` and `getLinkById` work in a manual test.

---

### T-05 · URL health checker service
**Goal**: Given a URL, return `{ status: 'alive' | 'dead', httpStatus?, finalUrl? }`.

**Steps**:
1. Create `src/services/healthChecker.ts`
2. Attempt HEAD request via `undici` with 10 s timeout
3. On 405 response, retry with GET
4. Follow up to 5 redirects; record final URL if host changed
5. Classify: 2xx/3xx → `alive`; 4xx/5xx/timeout/ENOTFOUND → `dead`; network errors → `dead`
6. Write Vitest unit tests mocking `undici` for each classification branch

**Done when**: Tests pass; function handles all edge cases including DNS failure and timeout.

---

### T-06 · Ingest route & job queue
**Goal**: `POST /api/ingest` accepts URL arrays; `GET /api/job/:id` streams progress.

**Steps**:
1. Create `src/jobs/jobQueue.ts` — `Map<string, JobState>` where `JobState = { total, checked, dead, alive, results: LinkRecord[] }`; export `createJob`, `updateJob`, `getJob`
2. Create `src/routes/ingest.ts`:
   - Validate incoming URL array (max 100 per request)
   - Deduplicate by `normaliseUrl`
   - Insert each as `status: pending` into DB
   - Create job, start async processing loop (health-check each URL, update job + DB)
   - Return `{ jobId, count }` immediately (async processing continues)
3. Create `src/routes/job.ts` — `GET /api/job/:jobId` returns current `JobState`
4. Create `src/routes/ingest.ts` multipart handler — accept `multipart/form-data` file, parse Netscape Bookmark HTML on server, extract `<A HREF>` values, forward to same processing pipeline
5. Mount both routes in `src/index.ts`

**Done when**: `POST /api/ingest` with 3 test URLs returns a `jobId`; polling `GET /api/job/:jobId` shows increasing `checked` count.

---

### T-07 · Wayback client service
**Goal**: Given a dead URL, return a snapshot URL and capture date.

**Steps**:
1. Create `src/services/waybackClient.ts`
2. `checkAvailability(url)` — GET Availability API, parse JSON, return `SnapshotResult`
3. `getLastGoodCapture(url)` — GET CDX API with `filter=statuscode:200&limit=1&fl=timestamp`, return date string or null
4. `fetchSnapshotText(snapshotUrl)` — fetch raw HTML using `if_` Wayback flag, strip `<script>`, `<style>`, `<nav>`, `<header>`, `<footer>` tags, return cleaned text (max 20 000 chars)
5. Implement 500 ms minimum delay between calls using a simple module-level queue / `lastCallTime` guard
6. Write unit tests with mocked `fetch`

**Done when**: `checkAvailability('http://example-dead-url.com')` returns a valid result or `{ available: false }`.

---

### T-08 · Archive route
**Goal**: `POST /api/archive { linkId }` triggers Wayback lookup and stores snapshot URL.

**Steps**:
1. Create `src/routes/archive.ts`
2. Load `LinkRecord` from DB; verify `status === 'dead'`
3. Call `checkAvailability(originalUrl)`
4. If available: call `getLastGoodCapture`, store `snapshotUrl` + `snapshotCapturedAt` in DB, update `status = 'resurrected'` (snapshot retrieved, not yet reconstructed — use intermediate status `'archiving'` if desired)
5. If not available: update `status = 'unrecoverable'`
6. Return updated `LinkRecord`

**Done when**: Calling the route for a known-dead URL stores a snapshot URL in the DB.

---

### T-09 · LLM reconstruction service & restore route
**Goal**: Given snapshot text, return structured `RestoredContent`; store in DB.

**Steps**:
1. Create `src/services/llmClient.ts`
2. Build system prompt instructing `gpt-4o-mini` to respond with JSON only: `{ title, summary, keyPoints: string[], category }`
3. Use `undici` to POST to OpenAI REST API; parse JSON response; validate shape with a simple type guard
4. Create `src/routes/restore.ts` — `POST /api/restore { linkId }`:
   - Load record; verify snapshot URL exists
   - Call `fetchSnapshotText(snapshotUrl)`
   - Call `llmClient.reconstruct(text)`
   - Store `restoredTitle`, `restoredSummary`, `restoredKeyPoints` (JSON), `restoredCategory`, `restoredAt`, `sourceSnapshotUrl` in DB
   - Update `status = 'resurrected'`
   - Return full `LinkRecord`
5. Mount route in `src/index.ts`

**Done when**: End-to-end: dead URL → archive → restore → DB has full `RestoredContent` fields populated.

---

### T-10 · Library & export routes
**Goal**: `GET /api/library` supports search/filter/pagination; `GET /api/export` downloads JSON.

**Steps**:
1. Create `src/routes/library.ts` — query params `q` (text search), `status` filter, `page` (default 1), `pageSize` (default 20); SQL LIKE search on `originalUrl`, `restoredTitle`, `restoredSummary`; return `{ items, total, page, pageSize }`
2. Create `src/routes/exportLib.ts` — fetch all records from DB, return as JSON file attachment (`Content-Disposition: attachment`)
3. Mount both in `src/index.ts`

**Done when**: `GET /api/library?q=example&status=resurrected` returns filtered results.

---

### T-11 · MCP server
**Goal**: `waybackServer.ts` exposes `wayback_check` and `wayback_fetch_text` as MCP tools.

**Steps**:
1. Install `@modelcontextprotocol/sdk`
2. Create `src/mcp/waybackServer.ts` — initialise MCP server with `StdioServerTransport`
3. Register tool `wayback_check`: input `{ url: string }`, calls `checkAvailability`, returns `SnapshotResult`
4. Register tool `wayback_fetch_text`: input `{ snapshotUrl: string }`, calls `fetchSnapshotText`, returns `{ text, title }`
5. Add `"mcp:start"` script to `server/package.json`: `"tsx src/mcp/waybackServer.ts"`
6. Update `.kiro/settings/mcp.json` to point to the compiled/tsx script

**Done when**: Kiro Archivist agent can invoke `wayback_check` and receive a valid result.

---

## Phase 2 — Frontend

### T-12 · Vite + React + Tailwind scaffold
**Goal**: Client boots with correct Tailwind config and design tokens.

**Steps**:
1. `pnpm create vite@latest client --template react-ts` (inside `packages/`)
2. Install `tailwindcss`, `postcss`, `autoprefixer`; init Tailwind
3. Configure `tailwind.config.ts`:
   - Extend colours with full palette from `docs/design.md` §2 (stone, sage, amber, rose, violet)
   - Add `Playfair Display`, `Inter`, `JetBrains Mono` to `fontFamily`
4. Add Google Fonts import link to `index.html`
5. Set up `vite.config.ts` with proxy: `"/api" → "http://localhost:3001"`
6. Install `framer-motion`, `gsap`, `@studio-freight/lenis`, `zustand`, `lucide-react`
7. `pnpm --filter client dev` → blank white page renders at `localhost:5173`

**Done when**: Tailwind classes work; custom colour tokens resolve; Google Fonts load.

---

### T-13 · Zustand store & API client
**Goal**: Global state store and typed API wrappers.

**Steps**:
1. Create `src/store/linkStore.ts` — Zustand store with `persist` middleware; state shape: `links`, `filter`, `query`, `activeId`; actions: `setLinks`, `upsertLink`, `setFilter`, `setQuery`, `setActiveId`
2. Create `src/lib/api.ts` — typed `fetch` wrappers for each endpoint using `VITE_API_BASE_URL`; all functions return typed responses from `@necrolink/shared`

**Done when**: `useStore()` hook returns store; `api.ingest(['http://example.com'])` resolves without TypeScript errors.

---

### T-14 · Lenis + GSAP setup
**Goal**: Smooth scroll and GSAP ScrollTrigger wired together.

**Steps**:
1. Create `src/hooks/useLenis.ts` — initialise Lenis, run its RAF loop inside `useEffect`, export instance ref
2. In `App.tsx`, call `useLenis`; wire Lenis to GSAP's ticker:
   ```typescript
   lenis.on('scroll', ScrollTrigger.update);
   gsap.ticker.add((time) => lenis.raf(time * 1000));
   gsap.ticker.lagSmoothing(0);
   ```
3. Create `src/animations/variants.ts` — Framer Motion `pageVariants`, `cardVariants`, `staggerContainer` definitions
4. Create `src/animations/tombstone.ts` — exports `initTombstoneReveal(el: Element)` using GSAP ScrollTrigger
5. Create `src/animations/rise.ts` — exports `playResurrectionTimeline(el: Element): Promise<void>` with the five-phase sequence

**Done when**: Scrolling is smooth; console shows no GSAP/Lenis conflicts.

---

### T-15 · Navbar & Hero section
**Goal**: Fully animated hero with CTA.

**Steps**:
1. Create `Navbar.tsx` — logo (tombstone icon + "NecroLink"), nav links ("How it works", "GitHub"), responsive
2. Create `Hero.tsx`:
   - Framer Motion `staggerContainer` for headline + sub-tagline + CTAs
   - Two CTA buttons: "Paste URLs" (scrolls to IngestPanel) and "Upload Bookmarks" (opens file dialog)
3. Create `FogEffect.tsx` — blurred SVG circle, `useTransform` on Lenis scroll offset for subtle parallax
4. `App.tsx` renders `<Navbar />` → `<Hero />`

**Done when**: Hero text stagger-animates on mount; fog moves on scroll.

---

### T-16 · Ingest panel
**Goal**: Working URL paste + bookmark upload with live progress.

**Steps**:
1. Install `react-dropzone`
2. Create `IngestPanel.tsx` — tab UI (Paste / Upload); manage local state
3. Create `UrlTextarea.tsx` — controlled `<textarea>`, split on newlines, basic URL validation, show error count
4. Create `BookmarkDropzone.tsx` — `react-dropzone`, client-side Netscape HTML parse (`src/lib/parseBookmarks.ts`), show extracted URL count before submit
5. Create `ProgressBar.tsx` — GSAP counter animation for `{ queued, checked, dead, alive }`, thin `violet-500` progress bar
6. Create `src/hooks/useHealthCheck.ts` — POST to `/api/ingest`, then poll `GET /api/job/:id` every 1 s until complete, update Zustand store via `upsertLink`

**Done when**: Pasting 5 URLs and clicking submit triggers polling; progress bar animates; Zustand store fills with `LinkRecord` objects.

---

### T-17 · Tombstone card — resting state
**Goal**: Dead links render as tombstone cards with scroll reveal.

**Steps**:
1. Create `TombstoneCard.tsx` — layout as specified in `docs/design.md` §5.3; props: `link: LinkRecord`
2. Load tombstone SVG (create a simple inline SVG, two variants: intact and crumbled)
3. Favicon: `<img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} />`
4. "Raise" button calls `setActiveId(link.id)` and triggers resurrection hook
5. In `GraveyardGrid.tsx`, after mount call `initTombstoneReveal` on each card ref via `useEffect`

**Done when**: Dead link cards appear on the page; scroll past them triggers the GSAP reveal animation.

---

### T-18 · Resurrection animation & resurrected card
**Goal**: Clicking "Raise" plays the full animation sequence and reveals reconstructed content.

**Steps**:
1. Create `src/hooks/useResurrection.ts` — POST `/api/archive { linkId }` then POST `/api/restore { linkId }`; update Zustand store with the returned `LinkRecord`; return `{ resurrect, isLoading }`
2. In `TombstoneCard.tsx`, on "Raise" click:
   - Call `playResurrectionTimeline(cardRef.current)` (async)
   - Call `resurrect(link.id)` in parallel
   - When both resolve, swap to `<ResurrectedCard />` via Framer Motion `AnimatePresence`
3. Create `ResurrectedCard.tsx` — layout as specified in `docs/design.md` §5.5; "View Snapshot" and "Share" buttons
4. Create `ResurrectionPanel.tsx` — animated content reveal (Framer Motion `layout` + stagger for bullet points)

**Done when**: Full flow — click Raise → shake → glow → rise → content appears with animation.

---

### T-19 · Unrecoverable card & status badges
**Goal**: Links with no archive render the crumbled tombstone variant.

**Steps**:
1. Create `UnrecoverableCard.tsx` — crumbled SVG tombstone, `rose-100/rose-600` badge, "No Archive Found" text
2. `GraveyardGrid.tsx` renders correct card variant based on `link.status`
3. Create `Badge.tsx` generic component — `variant` prop maps to colour scheme

**Done when**: A URL with no Wayback snapshot shows the crumbled card correctly.

---

### T-20 · Search bar & filter chips
**Goal**: Client-side real-time filtering of the graveyard grid.

**Steps**:
1. Create `SearchBar.tsx` — controlled input, `useDebounce(query, 300)`, updates `linkStore.setQuery`
2. Create `FilterChips.tsx` — chips for `ALL / RESURRECTED / UNRECOVERABLE / PENDING / ALIVE`; active chip highlighted `violet-500`; Framer Motion `layout` on the active indicator
3. In `GraveyardGrid.tsx`, derive `filteredLinks` from `links` using `filter` and `query` from store
4. Wrap card list in `<AnimatePresence mode="popLayout">` so filtered-out cards exit gracefully

**Done when**: Typing in search filters cards in real time; switching filter chips animates cards in/out.

---

### T-21 · Export & share functionality
**Goal**: JSON export and copy-to-clipboard shareable link.

**Steps**:
1. "Export Library" button in Navbar — calls `GET /api/export`, triggers browser file download
2. "Share" button on `ResurrectedCard.tsx` — encodes `linkId` into URL hash (`#r=<id>`), copies to clipboard; icon swaps to checkmark for 2 s
3. On page load, check URL hash; if `#r=<id>` present, auto-expand that card

**Done when**: Export downloads a valid JSON file; share link opens the page with the correct card expanded.

---

## Phase 3 — Polish & Submission

### T-22 · Responsive design pass
**Goal**: Site functions correctly on mobile (375 px) and tablet (768 px).

**Steps**:
1. Audit every component against breakpoints in `docs/design.md` §7
2. Fix any overflow, font-size, or grid issues
3. Ensure resurrection animation works on mobile (reduce `y` travel on small screens)
4. Verify `prefers-reduced-motion` skips animation phases as specified in `docs/design.md` §10

**Done when**: Manual check on 375 px viewport passes; no horizontal scroll.

---

### T-23 · Accessibility audit
**Goal**: All requirements in `docs/design.md` §10 are met.

**Steps**:
1. Add `aria-live="polite"` to progress counter
2. Verify all focus rings visible (custom `outline` via Tailwind `focus-visible:`)
3. Add `aria-label` to icon-only buttons
4. Test keyboard navigation through tombstone cards and filter chips
5. Confirm colour-contrast ratio ≥ 4.5:1 for all text/background combinations (use browser devtools)

**Done when**: Zero axe-core violations on the main view.

---

### T-24 · Performance optimisation
**Goal**: Lighthouse desktop performance ≥ 80.

**Steps**:
1. Add `loading="lazy"` to all favicon `<img>` elements
2. Virtualise the card grid with `@tanstack/react-virtual` if library > 20 items
3. Code-split `ResurrectionPanel` with `React.lazy`
4. Run `pnpm --filter client build`; check bundle size; split GSAP into a separate chunk if > 200 kB
5. Run Lighthouse in Chrome devtools; resolve any score < 80

**Done when**: Lighthouse desktop performance ≥ 80; no console errors in production build.

---

### T-25 · README & repo hygiene
**Goal**: Public repo is submission-ready.

**Steps**:
1. Write `README.md`:
   - Project tagline + demo GIF/screenshot
   - One-paragraph description
   - Quick-start (`pnpm install && pnpm dev`)
   - Environment variable table
   - Architecture diagram (ASCII from `docs/structure.md`)
   - Link to live demo (if deployed) and YouTube demo video
2. Verify `LICENSE` (MIT) is at root
3. Verify `.kiro/` is committed and NOT in `.gitignore`
4. Add repo description and topics on GitHub: `necrolink`, `kiroween`, `wayback-machine`, `react`, `typescript`
5. Check About sidebar: license set, Website set (demo URL)

**Done when**: Repo is public; `git clone` + `pnpm install` + `pnpm dev` works with `.env` populated.

---

### T-26 · Demo video & submission assets
**Goal**: All submission deliverables are complete.

**Steps**:
1. Record 3-minute YouTube demo: (a) paste 3–5 dead URLs, (b) watch tombstones appear, (c) click "Raise" on one, (d) show reconstructed content, (e) search/filter, (f) export JSON
2. Write blog post (300–500 words): problem, solution, Kiro features used, lessons learned
3. Publish `#KiroweenHackathon26` social post with repo link and demo video link
4. Fill in hackathon submission form; select categories: Resurrection, Demo, Blog, Social Blitz

**Done when**: Submission form submitted before deadline; all links resolve publicly.

---

## Task Summary

| Phase | Tasks | Estimated hours |
|---|---|---|
| 0 — Tooling | T-00 → T-02 | 3 h |
| 1 — Backend | T-03 → T-11 | 14 h |
| 2 — Frontend | T-12 → T-21 | 16 h |
| 3 — Polish | T-22 → T-26 | 7 h |
| **Total** | **27 tasks** | **~40 h** |

Comfortable within a 48-hour hackathon window for a solo developer, with ~8 hours reserve.
