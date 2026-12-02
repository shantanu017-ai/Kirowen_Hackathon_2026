# NecroLink — Requirements

> Version 1.0 · Kiroween 2026 Hackathon

---

## 1. Purpose

NecroLink turns dead bookmarks into a living, searchable library. It detects broken links, retrieves archived snapshots via the Wayback Machine, reconstructs the lost content with an LLM, and presents each recovered page in a "graveyard dashboard" where tombstone cards animate back to life.

---

## 2. Stakeholders

| Role | Concern |
|---|---|
| End user (student / researcher / journalist) | Recover knowledge from dead bookmarks quickly |
| Hackathon judge | Compelling demo, clean code, full Kiro feature usage |
| Submitter | Ship within 48 hours; satisfy every judging rubric |

---

## 3. Functional Requirements (EARS Notation)

### 3.1 URL Ingestion

**FR-01** WHEN a user pastes one or more URLs into the input field, THE SYSTEM SHALL validate each URL for correct format before processing begins.

**FR-02** WHEN a user uploads a browser bookmark export file (HTML format, Netscape Bookmark File format), THE SYSTEM SHALL parse all `<A HREF>` entries and enqueue them for health-checking.

**FR-03** WHILE ingestion is in progress, THE SYSTEM SHALL display a live counter showing (queued / checked / dead / alive) counts.

### 3.2 Link Health Detection

**FR-04** WHEN a URL is enqueued, THE SYSTEM SHALL send an HTTP HEAD request (falling back to GET on 405) with a 10-second timeout and classify the result as ALIVE (2xx / 3xx), DEAD (4xx / 5xx / timeout / DNS failure), or UNKNOWN.

**FR-05** THE SYSTEM SHALL deduplicate URLs by normalised form (lowercase scheme + host, stripped trailing slash) before dispatching health checks.

**FR-06** WHEN a URL resolves with a permanent redirect (301 / 308) to a different host, THE SYSTEM SHALL record both the original and final URLs.

### 3.3 Archive Retrieval

**FR-07** WHEN a URL is classified DEAD, THE SYSTEM SHALL query the Wayback Machine Availability API (`https://archive.org/wayback/available?url=<url>`) to locate the closest snapshot.

**FR-08** WHEN the Availability API returns a snapshot URL, THE SYSTEM SHALL fetch the raw HTML of that snapshot from the Wayback Machine CDX endpoint.

**FR-09** WHEN no snapshot is available in the Wayback Machine, THE SYSTEM SHALL mark the link as UNRECOVERABLE and display it as a crumbled tombstone.

**FR-10** THE SYSTEM SHALL respect a minimum 500 ms delay between Wayback API calls to avoid rate-limiting.

### 3.4 Content Reconstruction

**FR-11** WHEN a snapshot is fetched, THE SYSTEM SHALL send the extracted text (stripped of scripts and nav HTML) to the configured LLM and request: (a) a one-sentence summary, (b) a 3–5 bullet "key points" list, (c) a detected content category tag, and (d) the original page title.

**FR-12** WHEN the LLM reconstruction completes, THE SYSTEM SHALL store the result in the application database with a `restoredAt` timestamp and the source snapshot URL.

**FR-13** THE SYSTEM SHALL never expose raw LLM API keys on the client; all LLM calls MUST route through the Node.js backend.

### 3.5 Graveyard Dashboard

**FR-14** THE SYSTEM SHALL display each dead link as an animated tombstone card showing: original URL (truncated), domain favicon (via Google Favicon API), date of death (last-seen date from Wayback CDX or "Unknown"), and resurrection status.

**FR-15** WHEN a user clicks "Raise" on a tombstone, THE SYSTEM SHALL trigger the resurrection animation and display the reconstructed content in an expanded panel.

**FR-16** THE SYSTEM SHALL provide a search bar that filters tombstone cards by URL, title, summary text, or category tag in real time (client-side, debounced 300 ms).

**FR-17** THE SYSTEM SHALL provide filter chips for status: ALL / RESURRECTED / UNRECOVERABLE / PENDING.

**FR-18** WHEN the library contains more than 20 entries, THE SYSTEM SHALL paginate or virtualise the card list to maintain 60 fps scroll performance.

### 3.6 Export & Sharing

**FR-19** THE SYSTEM SHALL allow the user to export the full library as a JSON file containing all metadata and reconstructed content.

**FR-20** THE SYSTEM SHALL generate a shareable read-only link (encoded state in URL hash or short token) for a single resurrected entry.

### 3.7 Non-Functional Requirements

**NFR-01** The graveyard dashboard MUST achieve a Lighthouse performance score ≥ 80 on desktop.

**NFR-02** The resurrection animation sequence MUST complete in ≤ 2 seconds on a mid-range device.

**NFR-03** All network requests from the backend MUST time out within 15 seconds and surface user-facing error messages.

**NFR-04** The application MUST be fully functional without authentication (session stored in `localStorage`).

**NFR-05** The codebase MUST pass TypeScript strict-mode compilation with zero errors before each commit (enforced via Kiro save hook).

---

## 4. Out of Scope (v1.0)

- User accounts / persistent cloud storage
- Browser extension
- Automatic periodic re-checking of bookmarks
- Support for non-English pages (best-effort only)
- Wayback CDX full-text search
