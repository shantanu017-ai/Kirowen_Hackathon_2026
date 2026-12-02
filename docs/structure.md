# NecroLink — Project Structure

> Version 1.0 · Kiroween 2026 Hackathon

---

## 1. Top-Level Layout

```
necrolink/                              ← repo root
│
├── .kiro/                              ← Kiro configuration (NEVER gitignored)
│   ├── steering/
│   │   ├── design-system.md           ← Design tokens, component rules, animation contracts
│   │   └── architecture.md            ← Monorepo rules, API contracts, naming conventions
│   ├── hooks/
│   │   ├── on-save.json               ← Run typecheck + ESLint on every file save
│   │   └── on-commit.json             ← Run full test suite before each commit
│   ├── agents/
│   │   └── archivist.md               ← "Archivist" custom agent definition
│   └── settings/
│       └── mcp.json                   ← MCP server registration (Wayback tools)
│
├── packages/
│   ├── shared/                        ← Shared TypeScript types and utilities
│   ├── client/                        ← React + Vite frontend
│   └── server/                        ← Node.js + Express backend
│
├── docs/                              ← All spec documents
│   ├── requirements.md
│   ├── product.md
│   ├── design.md
│   ├── tech.md
│   ├── structure.md                   ← this file
│   └── tasks.md
│
├── pnpm-workspace.yaml
├── package.json                       ← Root dev scripts
├── tsconfig.base.json                 ← Shared TS config
├── .gitignore
├── LICENSE                            ← MIT
└── README.md
```

---

## 2. `packages/shared`

Consumed by both `client` and `server`. Published internally via pnpm workspace protocol (`"@necrolink/shared": "workspace:*"`).

```
packages/shared/
├── src/
│   ├── types.ts          ← All shared interfaces and enums (LinkRecord, RestoredContent…)
│   ├── constants.ts      ← WAYBACK_AVAILABILITY_API, CDX_API base URLs, status codes
│   └── utils.ts          ← normaliseUrl(), parseDomain(), truncateUrl()
├── tsconfig.json
└── package.json
```

---

## 3. `packages/client`

```
packages/client/
├── public/
│   └── favicon.ico
│
├── src/
│   ├── main.tsx                       ← Vite entry; mounts <App />; Lenis init
│   ├── App.tsx                        ← Root layout, routing (React Router), Lenis provider
│   │
│   ├── components/
│   │   ├── Navbar/
│   │   │   └── Navbar.tsx
│   │   │
│   │   ├── Hero/
│   │   │   ├── Hero.tsx               ← Headline, sub-tagline, CTA buttons
│   │   │   └── FogEffect.tsx          ← Lenis-parallax SVG blob
│   │   │
│   │   ├── IngestPanel/
│   │   │   ├── IngestPanel.tsx        ← Tab container (Paste / Upload)
│   │   │   ├── UrlTextarea.tsx
│   │   │   ├── BookmarkDropzone.tsx   ← react-dropzone wrapper
│   │   │   └── ProgressBar.tsx        ← GSAP-animated ingestion counter
│   │   │
│   │   ├── Graveyard/
│   │   │   ├── GraveyardGrid.tsx      ← CSS Grid + Framer Motion AnimatePresence
│   │   │   ├── TombstoneCard.tsx      ← Resting dead-link card
│   │   │   ├── ResurrectedCard.tsx    ← Expanded restored-content card
│   │   │   ├── UnrecoverableCard.tsx  ← Crumbled tombstone variant
│   │   │   └── ResurrectionPanel.tsx  ← Animated content reveal sub-component
│   │   │
│   │   ├── SearchFilter/
│   │   │   ├── SearchBar.tsx          ← Debounced search input
│   │   │   └── FilterChips.tsx        ← Status filter chips
│   │   │
│   │   └── ui/                        ← Generic primitives
│   │       ├── Button.tsx
│   │       ├── Badge.tsx
│   │       └── Tooltip.tsx
│   │
│   ├── hooks/
│   │   ├── useHealthCheck.ts          ← Calls POST /api/check, polls GET /api/job/:id
│   │   ├── useResurrection.ts         ← Calls POST /api/archive then POST /api/restore
│   │   ├── useLenis.ts                ← Returns Lenis instance ref
│   │   └── useDebounce.ts             ← Generic debounce hook (300 ms default)
│   │
│   ├── animations/
│   │   ├── tombstone.ts               ← GSAP ScrollTrigger scroll-reveal timeline factory
│   │   ├── rise.ts                    ← GSAP resurrection sequence (shake → glow → rise)
│   │   └── variants.ts                ← Framer Motion variant definitions (page, card, stagger)
│   │
│   ├── store/
│   │   └── linkStore.ts               ← Zustand store with localStorage persistence
│   │
│   ├── lib/
│   │   ├── api.ts                     ← Typed fetch wrappers for all backend endpoints
│   │   └── parseBookmarks.ts          ← Client-side Netscape Bookmark HTML parser
│   │
│   └── styles/
│       └── globals.css                ← Tailwind directives + custom CSS vars
│
├── index.html                         ← Google Fonts import, meta tags
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
└── package.json
```

---

## 4. `packages/server`

```
packages/server/
├── src/
│   ├── index.ts                       ← Express app bootstrap, middleware, route mounting
│   │
│   ├── routes/
│   │   ├── ingest.ts                  ← POST /api/ingest (URL array), POST /api/ingest/bookmark
│   │   ├── job.ts                     ← GET /api/job/:jobId
│   │   ├── archive.ts                 ← POST /api/archive
│   │   ├── restore.ts                 ← POST /api/restore
│   │   ├── library.ts                 ← GET /api/library
│   │   └── exportLib.ts               ← GET /api/export
│   │
│   ├── services/
│   │   ├── healthChecker.ts           ← HEAD/GET probe, timeout, classify ALIVE/DEAD/UNKNOWN
│   │   ├── waybackClient.ts           ← Availability API + CDX API + snapshot fetch
│   │   └── llmClient.ts               ← OpenAI gpt-4o-mini, structured JSON output
│   │
│   ├── jobs/
│   │   └── jobQueue.ts                ← In-memory queue (Map<jobId, JobState>)
│   │
│   ├── db/
│   │   ├── schema.ts                  ← better-sqlite3 CREATE TABLE statements
│   │   ├── queries.ts                 ← All prepared statements (insert, select, update)
│   │   └── migrate.ts                 ← Run on startup; idempotent schema migration
│   │
│   ├── middleware/
│   │   ├── errorHandler.ts            ← Centralised Express error middleware
│   │   └── requestLogger.ts           ← Minimal dev logger
│   │
│   └── mcp/
│       └── waybackServer.ts           ← MCP stdio server exposing wayback_check + wayback_fetch_text
│
├── data/                              ← SQLite .db file (gitignored)
├── .env.example
├── tsconfig.json
└── package.json
```

---

## 5. `.kiro` Configuration Files

### `.kiro/steering/design-system.md`
Instructs Kiro to enforce the colour palette, typography scale, component API, and animation contracts defined in `docs/design.md` whenever generating or editing frontend code.

### `.kiro/steering/architecture.md`
Instructs Kiro to enforce the monorepo package boundaries, shared-type usage, backend-only LLM calls, and API contract from `docs/tech.md`.

### `.kiro/hooks/on-save.json`
```json
{
  "event": "file:save",
  "run": "pnpm -r typecheck && pnpm -r lint",
  "description": "Typecheck and lint all packages on every file save"
}
```

### `.kiro/hooks/on-commit.json`
```json
{
  "event": "git:pre-commit",
  "run": "pnpm test",
  "description": "Run full test suite before each commit"
}
```

### `.kiro/agents/archivist.md`
A custom Kiro agent scoped to Wayback research tasks:
- **Role**: Given a dead URL, it uses the `wayback_check` and `wayback_fetch_text` MCP tools to investigate what is archived, summarise the page, and return a `RestoredContent` object.
- **Trigger**: Can be invoked by the developer to test archive retrieval for specific URLs during development.

### `.kiro/settings/mcp.json`
```json
{
  "mcpServers": {
    "wayback": {
      "command": "node",
      "args": ["packages/server/dist/mcp/waybackServer.js"],
      "transport": "stdio"
    }
  }
}
```

---

## 6. Data Flow Diagram

```
Browser (React)
     │
     │  POST /api/ingest { urls }
     ▼
Express Server
     │
     ├── jobQueue.ts  ──────────── stores JobState in memory
     │
     ├── healthChecker.ts
     │       │  HEAD/GET to original URLs
     │       ▼
     │   classify: ALIVE / DEAD / UNKNOWN
     │
     ├── [if DEAD] waybackClient.ts
     │       │  GET archive.org/wayback/available
     │       │  GET web.archive.org/cdx/search/cdx
     │       ▼
     │   SnapshotResult { available, url, timestamp }
     │
     ├── [if snapshot available] waybackClient.ts
     │       │  GET web.archive.org/web/{ts}if_/{url}
     │       ▼
     │   raw HTML → strip scripts/nav → plain text
     │
     ├── llmClient.ts
     │       │  POST api.openai.com/v1/chat/completions
     │       ▼
     │   RestoredContent { title, summary, keyPoints, category }
     │
     └── db/queries.ts → persist LinkRecord to SQLite
                 │
                 ▼
     GET /api/job/:jobId polling
                 │
                 ▼
     Browser updates Zustand store → Graveyard re-renders
```

---

## 7. Git Conventions

| Prefix | Use |
|---|---|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `chore:` | Config, deps, tooling |
| `docs:` | Documentation only |
| `style:` | Formatting, no logic change |
| `refactor:` | Restructure without feature change |
| `test:` | Adding or fixing tests |
| `anim:` | Animation-only changes |

Branch strategy: `main` is always deployable. Feature work on `feat/<name>`. Single committer for hackathon — no PR required.
