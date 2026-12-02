# NecroLink — Technical Specification

> Version 1.0 · Kiroween 2026 Hackathon

---

## 1. Stack Overview

| Layer | Technology | Rationale |
|---|---|---|
| Frontend framework | React 18 + TypeScript 5 (strict) | Component model suits the card-based graveyard UI; strict TS catches errors early |
| Build tool | Vite 5 | Fast HMR, native ESM, minimal config |
| Styling | Tailwind CSS 3 | Utility-first; design tokens map directly to the light colour palette |
| Smooth scroll | Lenis (`@studio-freight/lenis`) | Zero-jank momentum scrolling; syncs with GSAP ScrollTrigger |
| Scroll animations | GSAP 3 + ScrollTrigger | Tombstone reveal choreography; timeline-precise control |
| UI / gesture animations | Framer Motion 11 | Declarative layout animations, resurrection card expand/collapse, stagger variants |
| Backend runtime | Node.js 20 LTS + Express 5 | Minimal, well-known; handles proxy calls to Wayback + LLM |
| Language (backend) | TypeScript 5 (compiled via `tsx` / `tsc`) | Shared types with frontend via a `packages/shared` workspace |
| Database | SQLite via `better-sqlite3` | Zero-infrastructure; persists sessions to disk; trivial to reset for demo |
| LLM integration | OpenAI `gpt-4o-mini` via REST (backend only) | Cost-effective; 128 k context fits full page text |
| HTTP client | `undici` (Node) / native `fetch` (browser) | Built-in to Node 20; no extra dependency |
| Monorepo tooling | pnpm workspaces | Fast installs; shared `tsconfig` and types |

---

## 2. Repository Structure

```
necrolink/
├── .kiro/
│   ├── steering/
│   │   ├── design-system.md       # Kiro design-system steering doc
│   │   └── architecture.md        # Kiro architecture steering doc
│   ├── hooks/
│   │   ├── on-save.json           # typecheck + lint on file save
│   │   └── on-commit.json         # run tests before commit
│   └── agents/
│       └── archivist.md           # Custom Archivist agent definition
├── packages/
│   ├── shared/                    # Shared TypeScript types & utils
│   │   ├── src/
│   │   │   ├── types.ts           # LinkRecord, SnapshotResult, RestoredContent
│   │   │   └── constants.ts
│   │   └── package.json
│   ├── client/                    # React frontend
│   │   ├── src/
│   │   │   ├── main.tsx
│   │   │   ├── App.tsx
│   │   │   ├── components/
│   │   │   │   ├── Hero/
│   │   │   │   ├── IngestPanel/
│   │   │   │   ├── Graveyard/
│   │   │   │   │   ├── TombstoneCard.tsx
│   │   │   │   │   ├── ResurrectionPanel.tsx
│   │   │   │   │   └── GraveyardGrid.tsx
│   │   │   │   ├── SearchBar/
│   │   │   │   └── FilterChips/
│   │   │   ├── hooks/
│   │   │   │   ├── useHealthCheck.ts
│   │   │   │   ├── useResurrection.ts
│   │   │   │   └── useLenis.ts
│   │   │   ├── animations/
│   │   │   │   ├── tombstone.ts   # GSAP tombstone reveal timeline
│   │   │   │   └── rise.ts        # GSAP resurrection timeline
│   │   │   ├── store/
│   │   │   │   └── linkStore.ts   # Zustand store
│   │   │   └── styles/
│   │   │       └── globals.css
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   └── server/                    # Express backend
│       ├── src/
│       │   ├── index.ts
│       │   ├── routes/
│       │   │   ├── ingest.ts      # POST /api/ingest
│       │   │   ├── check.ts       # POST /api/check
│       │   │   ├── archive.ts     # POST /api/archive
│       │   │   └── restore.ts     # POST /api/restore
│       │   ├── services/
│       │   │   ├── healthChecker.ts
│       │   │   ├── waybackClient.ts
│       │   │   └── llmClient.ts
│       │   ├── db/
│       │   │   ├── schema.ts
│       │   │   └── queries.ts
│       │   └── mcp/
│       │       └── waybackServer.ts  # MCP server exposing Wayback tools
│       └── package.json
├── docs/                          # Spec files (this directory)
├── pnpm-workspace.yaml
├── package.json                   # Root scripts
├── tsconfig.base.json
└── README.md
```

---

## 3. API Design

### 3.1 Backend REST Endpoints

| Method | Path | Body | Response | Description |
|---|---|---|---|---|
| POST | `/api/ingest` | `{ urls: string[] }` | `{ jobId: string, count: number }` | Enqueue URLs for checking |
| POST | `/api/ingest/bookmark` | `multipart/form-data` | `{ jobId: string, count: number }` | Parse bookmark HTML and enqueue |
| GET | `/api/job/:jobId` | — | `{ status, results: LinkRecord[] }` | Poll job status |
| POST | `/api/archive` | `{ linkId: string }` | `{ snapshotUrl: string, capturedAt: string }` | Fetch Wayback snapshot |
| POST | `/api/restore` | `{ linkId: string }` | `RestoredContent` | LLM reconstruction |
| GET | `/api/library` | query: `q`, `status`, `page` | `{ items: LinkRecord[], total: number }` | Paginated library |
| GET | `/api/export` | — | `application/json` file download | Full library export |

### 3.2 Shared Types (`packages/shared/src/types.ts`)

```typescript
export type LinkStatus = 'pending' | 'alive' | 'dead' | 'unrecoverable' | 'resurrected';

export interface LinkRecord {
  id: string;                     // uuid
  originalUrl: string;
  normalisedUrl: string;
  status: LinkStatus;
  httpStatus?: number;
  finalUrl?: string;              // after redirects
  checkedAt?: string;             // ISO 8601
  snapshotUrl?: string;
  snapshotCapturedAt?: string;
  restored?: RestoredContent;
  createdAt: string;
}

export interface RestoredContent {
  title: string;
  summary: string;                // one sentence
  keyPoints: string[];            // 3–5 items
  category: string;               // e.g. "Technology", "Law", "Science"
  restoredAt: string;
  sourceSnapshotUrl: string;
}

export interface SnapshotResult {
  available: boolean;
  url?: string;
  timestamp?: string;
  status?: string;
}
```

---

## 4. External Services

### 4.1 Wayback Machine Availability API
```
GET https://archive.org/wayback/available?url={url}
```
Returns the closest snapshot. No API key required. Rate limit: courteous use, minimum 500 ms between requests.

### 4.2 Wayback Machine CDX API
```
GET https://web.archive.org/cdx/search/cdx
  ?url={url}&output=json&limit=1&fl=timestamp,statuscode&filter=statuscode:200
```
Used to find the last-known-good capture date ("date of death").

### 4.3 Wayback Snapshot Fetch
```
GET https://web.archive.org/web/{timestamp}if_/{originalUrl}
```
The `if_` flag returns the raw archived HTML without Wayback toolbar injection.

### 4.4 OpenAI API
- Model: `gpt-4o-mini`
- Called from backend only; key stored in `server/.env` as `OPENAI_API_KEY`
- System prompt instructs the model to return structured JSON matching `RestoredContent` minus `restoredAt` and `sourceSnapshotUrl`

---

## 5. MCP Server (`packages/server/src/mcp/waybackServer.ts`)

A lightweight MCP server exposes two Wayback tools so the Kiro Archivist agent can query archives directly during development and debugging.

**Tools exposed:**

| Tool name | Input | Output |
|---|---|---|
| `wayback_check` | `{ url: string }` | `SnapshotResult` |
| `wayback_fetch_text` | `{ snapshotUrl: string }` | `{ text: string, title: string }` |

The server listens on `stdio` transport and is registered in `.kiro/settings/mcp.json`.

---

## 6. State Management

**Zustand** (`linkStore.ts`) holds client-side state:
- `links: LinkRecord[]` — all ingested records
- `filter: LinkStatus | 'all'`
- `query: string`
- `activeId: string | null` — currently expanded tombstone

Persistence: `links` serialises to `localStorage` on every mutation via Zustand `persist` middleware, keyed by `necrolink-library-v1`.

---

## 7. Animation Architecture

| Concern | Library | Notes |
|---|---|---|
| Smooth scroll inertia | Lenis | Instantiated once in `App.tsx`; RAF loop drives GSAP |
| Tombstone card scroll-reveal | GSAP + ScrollTrigger | `from: { y: 40, opacity: 0, rotateX: -15 }` staggered per card |
| Resurrection sequence | GSAP timeline | Phase 1: shake → Phase 2: glow pulse → Phase 3: card flips / expands |
| Card layout shift | Framer Motion `layout` | Smooth reflow when cards expand/collapse |
| Filter chip transition | Framer Motion `AnimatePresence` | Cards exit with `opacity: 0, scale: 0.8` |
| Page entry | Framer Motion `motion.div` variants | Hero text stagger on mount |

---

## 8. Environment Variables

### Client (`packages/client/.env`)
```
VITE_API_BASE_URL=http://localhost:3001
```

### Server (`packages/server/.env`)
```
PORT=3001
OPENAI_API_KEY=sk-...
DATABASE_PATH=./data/necrolink.db
WAYBACK_MIN_DELAY_MS=500
```

---

## 9. Development Scripts (root `package.json`)

```json
{
  "scripts": {
    "dev": "concurrently \"pnpm --filter server dev\" \"pnpm --filter client dev\"",
    "build": "pnpm --filter shared build && pnpm --filter server build && pnpm --filter client build",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm -r lint",
    "test": "pnpm -r test"
  }
}
```

---

## 10. Browser Support

Evergreen browsers only (Chrome 112+, Firefox 115+, Safari 16.4+). No IE11, no polyfills for `fetch` or `ResizeObserver`.
