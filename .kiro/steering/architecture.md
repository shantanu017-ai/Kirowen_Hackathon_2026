# NecroLink — Architecture Steering

This document is a Kiro steering file. Follow every rule here whenever you generate or modify any code (frontend, backend, shared) in this project.

---

## Package Boundaries

This is a pnpm monorepo with three packages: `@necrolink/shared`, `@necrolink/client`, `@necrolink/server`.

| Rule | Detail |
|---|---|
| Shared types | All TypeScript interfaces and enums shared between client and server MUST live in `packages/shared/src/types.ts`. Never duplicate a type across packages. |
| Cross-package imports | Client may import from `@necrolink/shared` only. Server may import from `@necrolink/shared` only. Neither may import from the other's source. |
| Utilities | Pure functions usable by both sides go in `packages/shared/src/utils.ts`. |
| Constants | External API base URLs and magic numbers go in `packages/shared/src/constants.ts`. |

---

## Security Rules

**LLM API key**
- The `OPENAI_API_KEY` environment variable is ONLY read by `packages/server`.
- No LLM call, API key reference, or OpenAI import may appear in `packages/client`.
- All LLM requests flow through `POST /api/restore`.

**Secrets**
- No secret or key may appear in source code. Use `process.env` on the server and `import.meta.env.VITE_*` on the client (public, non-secret values only).
- `.env` files are gitignored. `.env.example` with placeholder values is committed.

---

## API Contract

All backend endpoints are prefixed `/api`. The client communicates exclusively through the typed wrappers in `packages/client/src/lib/api.ts`.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/ingest` | POST | Enqueue URL array |
| `/api/ingest/bookmark` | POST | Parse bookmark file and enqueue |
| `/api/job/:jobId` | GET | Poll job progress |
| `/api/archive` | POST | Trigger Wayback lookup |
| `/api/restore` | POST | LLM reconstruction |
| `/api/library` | GET | Paginated/filtered library |
| `/api/export` | GET | JSON file download |

Never add client-side fetch calls outside `src/lib/api.ts`. Never hardcode API URLs in components — use `import.meta.env.VITE_API_BASE_URL`.

---

## State Management

- Zustand store (`src/store/linkStore.ts`) is the single source of truth for client state.
- Components read state via `useStore` selectors; never pass the whole store as a prop.
- Persistence: `persist` middleware serialises to `localStorage` key `necrolink-library-v1`.
- Server state (in-flight requests) is managed by React Query hooks or simple `useEffect` polling — not stored in Zustand.

---

## Database Rules

- SQLite via `better-sqlite3`. Database file path is set by `DATABASE_PATH` env var.
- All queries are prepared statements in `packages/server/src/db/queries.ts`. No raw SQL strings outside that file.
- Schema migration runs on server startup via `src/db/migrate.ts` (idempotent).
- `restoredKeyPoints` is stored as a JSON string array and parsed on read.

---

## Error Handling

- Backend: all route handlers are wrapped so thrown errors reach `src/middleware/errorHandler.ts`. That handler returns `{ error: string }` JSON — never a stack trace.
- Frontend: API wrapper functions in `src/lib/api.ts` throw typed `ApiError` objects. Components catch these and display toast notifications.
- External service timeouts: 15 seconds maximum for all outbound requests. Exceeding this counts as a failure.
- Retry policy: one automatic retry for Wayback API and LLM calls; then mark UNRECOVERABLE.

---

## TypeScript Rules

- `strict: true` in all `tsconfig.json` files. Zero `any` types — use `unknown` and narrow.
- No `// @ts-ignore` or `// @ts-expect-error` without a comment explaining why.
- All React component prop types are defined with `interface`, not `type`, for consistency.
- Enums are not used; use `const` object + `typeof` union instead.

---

## Testing Rules

- Unit tests live alongside source files: `foo.ts` → `foo.test.ts`.
- Test runner: Vitest.
- Mock all external HTTP calls with `vi.mock` or `vi.spyOn`; never make real network calls in tests.
- Minimum coverage target: 80 % for `packages/shared` and `packages/server/src/services`.

---

## Naming Conventions

| Entity | Convention | Example |
|---|---|---|
| React components | PascalCase | `TombstoneCard` |
| Hooks | camelCase with `use` prefix | `useResurrection` |
| Services (server) | camelCase | `waybackClient` |
| DB queries | camelCase verb + noun | `insertLink`, `getLinkById` |
| Route files | camelCase noun | `archive.ts`, `restore.ts` |
| Animation factories | camelCase verb | `playResurrectionTimeline` |
| Env vars (server) | UPPER_SNAKE_CASE | `OPENAI_API_KEY` |
| Env vars (client) | `VITE_` prefix + UPPER_SNAKE | `VITE_API_BASE_URL` |

---

## Wayback Rate Limiting

The `waybackClient.ts` service MUST enforce a minimum 500 ms delay between all outbound calls to `archive.org`. Implement this via a module-level `lastCallTime` guard. This applies to both the Availability API and the CDX API. Fetching the actual snapshot HTML is not subject to this delay but must still respect the 15-second timeout.
