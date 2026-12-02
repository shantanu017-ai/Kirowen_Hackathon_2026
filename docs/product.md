# NecroLink — Product Document

> Version 1.0 · Kiroween 2026 Hackathon

---

## 1. Vision

> "Your bookmarks aren't dead. They're just waiting to be raised."

The web rots. Roughly half of the URLs cited in Supreme Court opinions from 2014 no longer resolve, and personal bookmark libraries accumulate dead links silently. Existing archival tools — Wayback Machine, archive.today — only *store* dead pages. Nobody *resurrects* them into something immediately useful.

NecroLink turns your dead bookmarks into a living, searchable afterlife library. It detects which links have died, retrieves archived snapshots, reconstructs the lost content with AI, and re-presents each page — summarised, categorised, and readable — in a graveyard dashboard where tombstone cards rise back to life.

---

## 2. Problem

| Dimension | Evidence |
|---|---|
| Scale | ~half of URLs in Harvard Law Review citations dead within 10 years |
| Frequency | Every browser user accumulates dead bookmarks passively |
| Current tools | Wayback Machine: manual, one URL at a time, raw HTML dump |
| Gap | No tool batch-processes, summarises, and presents recovered content in a usable format |

---

## 3. Target Users

**Primary — The Researcher / Student**
Saves dozens of academic and news URLs per week. Discovers months later that sources cited in a draft no longer exist. Needs to recover the substance of the page, not just prove it existed.

**Secondary — The Journalist / Lawyer**
Requires verifiable, archived evidence for citations. Needs provenance (snapshot URL, capture date) alongside reconstructed content.

**Tertiary — The Power Bookmarker**
Thousands of saved links accumulated over years. Wants a one-shot audit of their library to surface what is dead and what can be recovered.

---

## 4. User Journey

```
1. Land on NecroLink
   └─ Hero section with tagline + single CTA: "Check my links"

2. Ingest
   ├─ Paste URLs (one per line) into the input box
   └─ OR upload a browser bookmark HTML export

3. Health Check (automated, animated progress)
   └─ Each URL is probed; cards begin appearing: green (alive) / tombstone (dead)

4. Graveyard Dashboard populates
   └─ Dead links appear as tombstone cards with domain, URL, date of death

5. Resurrect (user-initiated or auto-queue)
   ├─ Click "Raise" → séance animation plays
   └─ Tombstone rises: summary, key points, category, snapshot link revealed

6. Search & Filter
   └─ Find any recovered entry by keyword, domain, or category

7. Export / Share
   └─ Download JSON or copy shareable link to a single entry
```

---

## 5. Key Differentiators

| Feature | Wayback Machine | archive.today | NecroLink |
|---|---|---|---|
| Batch URL check | ✗ | ✗ | ✓ |
| Bookmark file import | ✗ | ✗ | ✓ |
| AI summary of recovered content | ✗ | ✗ | ✓ |
| Graveyard UI with animation | ✗ | ✗ | ✓ |
| Searchable recovered library | ✗ | ✗ | ✓ |

---

## 6. Success Metrics (Hackathon Scope)

| Metric | Target |
|---|---|
| Dead link detection accuracy | > 95 % (manual sample of 20 URLs) |
| Resurrection success rate | > 70 % of dead links with a Wayback snapshot |
| Demo clarity | Judges understand the full flow in ≤ 3 minutes |
| Lighthouse desktop performance | ≥ 80 |
| Kiro features demonstrated | Spec, steering, hooks, custom agent, MCP server |

---

## 7. Hackathon Submission Checklist

- [ ] Public GitHub repo
- [ ] LICENSE file (MIT)
- [ ] `/.kiro` directory committed (never gitignored)
- [ ] 3-minute YouTube demo video
- [ ] Blog post published and linked in submission
- [ ] `#KiroweenHackathon26` social post published
- [ ] Submission form completed before deadline
