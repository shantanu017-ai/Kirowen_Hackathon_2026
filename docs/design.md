# NecroLink — Design Specification

> Version 1.0 · Kiroween 2026 Hackathon

---

## 1. Design Philosophy

NecroLink lives at the intersection of utility and atmosphere. The graveyard metaphor is not decoration — it is the information architecture. Every visual decision reinforces the resurrection narrative: faded and still when dead, luminous and alive when recovered. The palette stays **light** (soft off-whites, warm stone, pale sage) so the product reads as polished and trustworthy, not gothic and gimmicky.

---

## 2. Colour Palette

All tokens are defined in `tailwind.config.ts` under `theme.extend.colors`.

| Token | Hex | Usage |
|---|---|---|
| `stone-50` | `#FAFAF9` | App background |
| `stone-100` | `#F5F5F4` | Card surface (resting tombstone) |
| `stone-200` | `#E7E5E4` | Card border, dividers |
| `stone-500` | `#78716C` | Secondary text, metadata |
| `stone-700` | `#44403C` | Primary body text |
| `stone-900` | `#1C1917` | Headings |
| `sage-100` | `#E8F0E9` | Alive-link badge background |
| `sage-500` | `#4D7C52` | Alive-link badge text, success states |
| `amber-100` | `#FEF3C7` | Pending badge background |
| `amber-600` | `#D97706` | Pending badge text |
| `rose-100` | `#FFE4E6` | Unrecoverable badge background |
| `rose-600` | `#E11D48` | Unrecoverable badge text |
| `violet-100` | `#EDE9FE` | Resurrection glow (resting) |
| `violet-500` | `#8B5CF6` | Resurrection glow (active), CTA button |
| `violet-600` | `#7C3AED` | CTA button hover |

Custom additions in `tailwind.config.ts`:
```js
sage: {
  100: '#E8F0E9',
  500: '#4D7C52',
}
```

---

## 3. Typography

| Role | Font | Weight | Size (desktop) |
|---|---|---|---|
| Display heading | `Playfair Display` (Google Fonts) | 700 | `clamp(2.5rem, 5vw, 4rem)` |
| Section heading | `Playfair Display` | 600 | `1.75rem` |
| Card title | `Inter` | 600 | `1rem` |
| Body / summary | `Inter` | 400 | `0.9375rem` |
| Metadata / caption | `Inter` | 400 | `0.8125rem` |
| Monospace (URL) | `JetBrains Mono` | 400 | `0.8125rem` |

Load all three from Google Fonts in `index.html`. Fallback stack: `system-ui, sans-serif`.

---

## 4. Spacing & Layout

- Base unit: `4px` (Tailwind default)
- Max content width: `1280px`, centred with `mx-auto px-6`
- Card grid: CSS Grid, `auto-fill`, `minmax(320px, 1fr)`, gap `1.5rem`
- Tombstone card: `rounded-2xl`, `shadow-sm` resting → `shadow-lg` resurrected
- Section vertical rhythm: `py-20` between major sections

---

## 5. Component Specifications

### 5.1 Hero Section

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│   ☠  NecroLink                    [nav links]       │
│                                                     │
│   Your bookmarks aren't dead.                       │
│   They're just waiting to be raised.                │
│                                                     │
│   [  Paste URLs  ]  or  [ Upload Bookmarks ]        │
│                                                     │
│   ░░░░░░░░░░░░░░░░  subtle fog / mist animation     │
│                                                     │
└─────────────────────────────────────────────────────┘
```

- Background: `stone-50` with a very subtle radial gradient (`stone-100` at edges)
- Tagline: `Playfair Display 700`, `stone-900`, stagger-in with Framer Motion variants
- Sub-tagline: `Inter 400`, `stone-500`
- CTA buttons: primary (`violet-500` fill, white text), secondary (outlined `stone-200`)
- Fog effect: Lenis-driven parallax on a blurred `stone-200` SVG blob behind the text

### 5.2 Ingest Panel

A modal-like card (`stone-100` bg, `rounded-3xl`, `shadow-xl`) centred below the hero.

- **Tab 1 — Paste URLs**: `<textarea>` with placeholder `"https://example.com\nhttps://..."`, monospace font, `stone-200` border, `violet-500` focus ring
- **Tab 2 — Upload**: drag-and-drop zone with dashed `stone-300` border, file icon, `violet-500` hover state
- Submit button: full-width, `violet-500 → violet-600` hover, rounded pill, Framer Motion `whileHover` scale `1.02`
- Progress bar: thin `violet-500` bar beneath the button, animated with GSAP

### 5.3 Tombstone Card (resting state)

```
┌──────────────────────────────────┐
│  🪦  favicon  domain.com         │
│                                  │
│  ████████████████ (URL)          │
│                                  │
│  Died: 14 Mar 2023               │
│  Status: ● DEAD                  │
│                                  │
│  [ Raise ↑ ]                     │
└──────────────────────────────────┘
```

- Background: `stone-100`
- Border: `1px solid stone-200`
- Tombstone icon: a custom SVG tombstone (`stone-400`) top-left
- URL: `JetBrains Mono`, `stone-500`, truncated with `text-ellipsis`
- "Died" date: `Inter 400`, `stone-500`, `text-sm`
- Status badge: colour-coded pill (see palette)
- "Raise" button: `violet-500` text, `violet-100` bg, pill shape, `hover:bg-violet-200`
- Scroll-reveal: GSAP `from: { y: 50, opacity: 0, rotateX: -12deg }` triggered by ScrollTrigger when card enters viewport; stagger `0.08s` per card

### 5.4 Tombstone Card — Resurrection Animation Sequence

Triggered by clicking "Raise":

1. **Shake** (0–300 ms): GSAP `x` wiggle `±4px` × 3 cycles (`ease: "power1.inOut"`)
2. **Glow pulse** (300–700 ms): `box-shadow` from `0 0 0px transparent` → `0 0 24px violet-300` → settle `0 0 8px violet-200`
3. **Rise** (700–1200 ms): GSAP `y: -8px`, `scale: 1.01`, card background transitions from `stone-100` to `white`
4. **Expand** (1200–1800 ms): Framer Motion `layout` animation reveals the reconstructed content panel below the card metadata; card gains `shadow-lg`
5. **Content fade-in** (1600–2000 ms): summary, key-points bullet list, and category tag fade and slide in with `opacity: 0 → 1`, `y: 8 → 0`

### 5.5 Resurrected Card (expanded state)

```
┌──────────────────────────────────┐
│  ✦  favicon  domain.com          │  ← tombstone icon → sparkle
│                                  │
│  Restored Title of the Page      │
│                                  │
│  Summary sentence goes here…     │
│                                  │
│  • Key point one                 │
│  • Key point two                 │
│  • Key point three               │
│                                  │
│  🏷  Technology    📅 2023-03-14 │
│                                  │
│  [View Snapshot ↗]  [Share ⟳]   │
└──────────────────────────────────┘
```

- Background: `white`, border `1px solid violet-200`
- Title: `Inter 600`, `stone-900`
- Summary: `Inter 400`, `stone-700`
- Key points: `ul` with `violet-500` bullet dots, `stone-700` text
- Category tag: `sage-100` bg, `sage-500` text, pill
- "View Snapshot" and "Share" buttons: outlined, `stone-700` text, hover `violet-100` bg

### 5.6 Unrecoverable Card

Same layout as resting tombstone but:
- Tombstone SVG is "crumbled" (a broken/cracked variant)
- Background: `stone-100`, slight `opacity-70`
- Status badge: `rose-100` / `rose-600`, label "UNRECOVERABLE"
- No "Raise" button; replaced with "No Archive Found" label in `stone-400`

### 5.7 Search & Filter Bar

Sticky positioned `top-0`, `z-10`, backdrop blur `backdrop-blur-sm bg-stone-50/80`.

- Search input: rounded pill, `stone-200` border, magnifier icon, `violet-500` focus ring, `Inter 400`
- Filter chips: `ALL` / `RESURRECTED` / `UNRECOVERABLE` / `PENDING` / `ALIVE`
  - Inactive: `stone-100` bg, `stone-700` text
  - Active: `violet-500` bg, `white` text
  - Framer Motion `layout` on the active indicator underline

### 5.8 Progress / Live Counter Bar

Appears during ingestion below the ingest panel.

```
  Queued: 42   Checked: 18   Dead: 7   Alive: 11   Pending: 24
  ████████████░░░░░░░░░░░░░░░░░░░   42%
```

- Numbers animate up with GSAP counter tween
- Progress bar: `violet-500`, `h-1`, `rounded-full`, `transition-width` via GSAP

---

## 6. Page Layout Flow

```
[Navbar]
[Hero — tagline + CTA]
[Ingest Panel]
[Progress Bar (conditional)]
[Search + Filter Bar (sticky)]
[Graveyard Grid]
  ├── TombstoneCard × N
  └── Load More button (if > 20)
[Footer]
```

---

## 7. Responsive Behaviour

| Breakpoint | Grid columns | Card min-width |
|---|---|---|
| `< 640px` (mobile) | 1 | 100% |
| `640–1024px` (tablet) | 2 | 280px |
| `≥ 1024px` (desktop) | 3 | 320px |

Tombstone card resurrection panel stacks vertically on mobile (content below metadata).

---

## 8. Micro-interactions

| Trigger | Response |
|---|---|
| Hover on tombstone card | Subtle `translateY(-3px)`, `shadow-md` via Tailwind `transition` |
| Hover on CTA button | `scale(1.02)` via Framer Motion `whileHover` |
| Filter chip click | Framer Motion `AnimatePresence` exit/enter of matching cards |
| Search typing | 300 ms debounce, cards re-filter with Framer Motion `layout` |
| Copy share link | Button icon swaps to checkmark for 2 s, then resets |

---

## 9. Iconography

- Use `lucide-react` for all UI icons (consistent stroke weight `1.5`, size `16–20px`)
- Custom tombstone SVG (designed in-project, two variants: intact and crumbled)
- Favicon retrieval: `https://www.google.com/s2/favicons?domain={domain}&sz=32`

---

## 10. Accessibility

- All interactive elements have visible focus rings (`violet-500` outline, `2px`, `offset-2`)
- Colour is never the sole differentiator; status badges include text labels
- Resurrection animation respects `prefers-reduced-motion`: when set, skip phases 1–3; jump straight to expanded state
- `aria-live="polite"` region for the progress counter
- All images and icons have `aria-label` or `aria-hidden="true"` as appropriate
