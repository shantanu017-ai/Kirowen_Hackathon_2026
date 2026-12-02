# NecroLink — EARS Notation Requirements

> EARS = Easy Approach to Requirements Syntax  
> Patterns used: Ubiquitous · Event-driven · Unwanted behaviour · State-driven · Optional feature

---

## Pattern Reference

| Pattern | Template |
|---|---|
| Ubiquitous | `THE SYSTEM SHALL <action>` |
| Event-driven | `WHEN <trigger>, THE SYSTEM SHALL <action>` |
| Unwanted behaviour | `IF <condition>, THE SYSTEM SHALL <action>` |
| State-driven | `WHILE <state>, THE SYSTEM SHALL <action>` |
| Optional feature | `WHERE <feature included>, THE SYSTEM SHALL <action>` |

---

## 1. URL Ingestion

**NL-01** *(Event-driven)*  
WHEN a user submits one or more URLs via the paste input, THE SYSTEM SHALL validate each URL against RFC 3986 format before inserting any record into the database.

**NL-02** *(Event-driven)*  
WHEN a URL fails format validation, THE SYSTEM SHALL display an inline error on that line and exclude it from the processing queue without blocking valid URLs.

**NL-03** *(Event-driven)*  
WHEN a user uploads a file, THE SYSTEM SHALL verify the file is Netscape Bookmark File format (presence of `<!DOCTYPE NETSCAPE-Bookmark-file-1>`) before attempting to parse it.

**NL-04** *(If — Unwanted behaviour)*  
IF the uploaded file is not a valid Netscape Bookmark file, THE SYSTEM SHALL display an error message and discard the file without modifying application state.

**NL-05** *(Event-driven)*  
WHEN a valid bookmark file is uploaded, THE SYSTEM SHALL extract all `<A HREF="…">` attribute values and enqueue them for health-checking.

**NL-06** *(Ubiquitous)*  
THE SYSTEM SHALL deduplicate URLs by normalised form (lowercase scheme and host, trailing slash removed) across both paste and upload ingestion paths.

**NL-07** *(State-driven)*  
WHILE URL ingestion is in progress, THE SYSTEM SHALL update the live counter (queued / checked / dead / alive) at most once per second to avoid UI thrash.

---

## 2. Link Health Detection

**NL-08** *(Event-driven)*  
WHEN a URL enters the processing queue, THE SYSTEM SHALL dispatch an HTTP HEAD request to that URL with a maximum timeout of 10 seconds.

**NL-09** *(If — Unwanted behaviour)*  
IF the server responds to a HEAD request with HTTP 405 Method Not Allowed, THE SYSTEM SHALL retry the same URL using an HTTP GET request.

**NL-10** *(Event-driven)*  
WHEN an HTTP response with status 2xx or 3xx is received, THE SYSTEM SHALL classify the URL as ALIVE and record the final resolved URL if it differs from the original.

**NL-11** *(Event-driven)*  
WHEN an HTTP response with status 4xx or 5xx is received, or when the request times out or fails with a DNS resolution error, THE SYSTEM SHALL classify the URL as DEAD.

**NL-12** *(Ubiquitous)*  
THE SYSTEM SHALL process health checks concurrently with a maximum concurrency of 5 simultaneous requests to avoid overwhelming the Node.js event loop or triggering remote rate limits.

---

## 3. Archive Retrieval

**NL-13** *(Event-driven)*  
WHEN a URL is classified DEAD, THE SYSTEM SHALL query the Wayback Machine Availability API (`https://archive.org/wayback/available?url=<url>`) to determine whether an archived snapshot exists.

**NL-14** *(Ubiquitous)*  
THE SYSTEM SHALL enforce a minimum delay of 500 milliseconds between successive Wayback Machine API calls to comply with the service's acceptable-use policy.

**NL-15** *(Event-driven)*  
WHEN the Availability API returns a snapshot, THE SYSTEM SHALL also query the CDX API to retrieve the most recent HTTP 200 capture date and store it as the link's "date of death".

**NL-16** *(Event-driven)*  
WHEN the Availability API indicates no snapshot is available, THE SYSTEM SHALL mark the link status as UNRECOVERABLE and cease further processing for that URL.

**NL-17** *(If — Unwanted behaviour)*  
IF the Wayback Machine Availability API request fails with a network error or returns a non-200 HTTP status, THE SYSTEM SHALL retry once after a 2-second delay; if the retry also fails, THE SYSTEM SHALL mark the link as UNRECOVERABLE.

**NL-18** *(Event-driven)*  
WHEN a snapshot URL is obtained, THE SYSTEM SHALL fetch the archived HTML using the `if_` Wayback flag (`/web/{timestamp}if_/{url}`) to retrieve the raw page without Wayback toolbar injection.

---

## 4. Content Reconstruction

**NL-19** *(Event-driven)*  
WHEN archived HTML is successfully fetched, THE SYSTEM SHALL strip all `<script>`, `<style>`, `<nav>`, `<header>`, and `<footer>` elements before passing the remaining text to the LLM.

**NL-20** *(Ubiquitous)*  
THE SYSTEM SHALL truncate the text supplied to the LLM to a maximum of 20 000 characters, retaining the leading portion of the document, to stay within token limits and control cost.

**NL-21** *(Event-driven)*  
WHEN the LLM is invoked, THE SYSTEM SHALL request a JSON response containing exactly: `title` (string), `summary` (one sentence string), `keyPoints` (array of 3–5 strings), and `category` (string).

**NL-22** *(If — Unwanted behaviour)*  
IF the LLM response cannot be parsed as valid JSON matching the expected schema, THE SYSTEM SHALL retry the request once; if the retry also fails, THE SYSTEM SHALL mark the link as UNRECOVERABLE with an error note of "Reconstruction failed".

**NL-23** *(Ubiquitous)*  
THE SYSTEM SHALL never expose the LLM API key on the client; all LLM calls MUST originate from the Node.js backend process.

**NL-24** *(Event-driven)*  
WHEN reconstruction succeeds, THE SYSTEM SHALL persist the full `RestoredContent` record in the database with a `restoredAt` ISO 8601 timestamp and the source snapshot URL.

---

## 5. Graveyard Dashboard

**NL-25** *(Ubiquitous)*  
THE SYSTEM SHALL display each dead or processed link as a tombstone card showing: truncated original URL, domain favicon, date of death, and current status badge.

**NL-26** *(Event-driven)*  
WHEN a user clicks the "Raise" button on a tombstone card, THE SYSTEM SHALL execute the resurrection animation sequence and, upon completion, display the reconstructed content in the expanded card panel.

**NL-27** *(State-driven)*  
WHILE a resurrection request is in flight, THE SYSTEM SHALL disable the "Raise" button and display a loading indicator on the card to prevent duplicate requests.

**NL-28** *(Event-driven)*  
WHEN the user types in the search input, THE SYSTEM SHALL filter the visible tombstone cards by partial match against the original URL, restored title, restored summary, and category — debounced by 300 milliseconds.

**NL-29** *(Event-driven)*  
WHEN a filter chip is selected, THE SYSTEM SHALL update the visible card set to show only links matching the selected status (ALL / RESURRECTED / UNRECOVERABLE / PENDING / ALIVE) and animate the transition using `AnimatePresence`.

**NL-30** *(State-driven)*  
WHILE the library contains more than 20 entries, THE SYSTEM SHALL virtualise the card list to maintain smooth scrolling performance (target: 60 fps on mid-range hardware).

---

## 6. Performance & Accessibility

**NL-31** *(Ubiquitous)*  
THE SYSTEM SHALL complete the full resurrection animation sequence (all five phases) within 2000 milliseconds on a mid-range device.

**NL-32** *(Optional feature — `prefers-reduced-motion: reduce`)*  
WHERE the user's operating system preference is `prefers-reduced-motion: reduce`, THE SYSTEM SHALL skip animation phases 1 through 3 of the resurrection sequence and display the expanded card immediately.

**NL-33** *(Ubiquitous)*  
THE SYSTEM SHALL provide a visible keyboard focus ring on every interactive element, using a `violet-500` outline of 2 px width with 2 px offset.

**NL-34** *(Ubiquitous)*  
THE SYSTEM SHALL include a text label alongside any colour-coded status indicator so that status is not communicated by colour alone.

**NL-35** *(Event-driven)*  
WHEN the library progress counter updates, THE SYSTEM SHALL announce the change via an `aria-live="polite"` region so screen readers receive the update without interrupting current focus.

---

## 7. Data Persistence & Export

**NL-36** *(Ubiquitous)*  
THE SYSTEM SHALL persist all `LinkRecord` objects to `localStorage` on every Zustand store mutation so the library survives a browser refresh without requiring re-ingestion.

**NL-37** *(Event-driven)*  
WHEN the user clicks "Export Library", THE SYSTEM SHALL generate a JSON file containing all `LinkRecord` objects in the database and trigger a browser download with filename `necrolink-export-{date}.json`.

**NL-38** *(Event-driven)*  
WHEN the user clicks "Share" on a resurrected card, THE SYSTEM SHALL write the link's `id` into the URL hash (`#r=<id>`), copy the resulting URL to the clipboard, and display a confirmation indicator for 2 seconds.

**NL-39** *(Event-driven)*  
WHEN the application loads and the URL hash contains `#r=<id>`, THE SYSTEM SHALL automatically expand the card matching that `id` without requiring user interaction.

---

## 8. Error Handling

**NL-40** *(If — Unwanted behaviour)*  
IF any backend request to an external service (Wayback Machine or OpenAI) exceeds 15 seconds, THE SYSTEM SHALL cancel the request, record the error in the database, and return a user-facing error message on the affected card.

**NL-41** *(If — Unwanted behaviour)*  
IF the backend server is unreachable when the client makes an API call, THE SYSTEM SHALL display a non-blocking toast notification describing the failure and retain the last known application state.

**NL-42** *(Ubiquitous)*  
THE SYSTEM SHALL log all unhandled promise rejections in the backend with a timestamp, route path, and error message for debugging, without exposing stack traces to the client.
