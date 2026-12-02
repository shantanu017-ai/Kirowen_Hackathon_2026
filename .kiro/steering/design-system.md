# NecroLink — Design System Steering

This document is a Kiro steering file. Follow every rule here whenever you generate or modify frontend code (components, styles, animations) in this project.

---

## Colour Tokens

Use ONLY the colours defined below. Never introduce a hex value or Tailwind colour not in this list.

```
stone-50   #FAFAF9   App background
stone-100  #F5F5F4   Card surface (resting)
stone-200  #E7E5E4   Borders, dividers
stone-500  #78716C   Secondary text, metadata
stone-700  #44403C   Body text
stone-900  #1C1917   Headings

sage-100   #E8F0E9   Alive badge background
sage-500   #4D7C52   Alive badge text, success states

amber-100  #FEF3C7   Pending badge background
amber-600  #D97706   Pending badge text

rose-100   #FFE4E6   Unrecoverable badge background
rose-600   #E11D48   Unrecoverable badge text

violet-100 #EDE9FE   Resurrection glow (resting)
violet-500 #8B5CF6   Primary CTA, resurrection glow (active), active chip
violet-600 #7C3AED   CTA hover state
```

---

## Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| Display heading | Playfair Display | 700 | clamp(2.5rem, 5vw, 4rem) |
| Section heading | Playfair Display | 600 | 1.75rem |
| Card title | Inter | 600 | 1rem |
| Body / summary | Inter | 400 | 0.9375rem |
| Metadata | Inter | 400 | 0.8125rem |
| URL / monospace | JetBrains Mono | 400 | 0.8125rem |

Never use font weights not listed above. Never introduce a new font family.

---

## Spacing & Layout Rules

- Base unit: 4 px (Tailwind default). Use Tailwind spacing scale only.
- Max content width: 1280 px (`max-w-7xl mx-auto px-6`).
- Card grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6`.
- Section padding: `py-20` between major sections.
- Card border radius: `rounded-2xl`.

---

## Component Rules

**Buttons — primary CTA**
- Class: `bg-violet-500 hover:bg-violet-600 text-white font-semibold rounded-full px-6 py-3 transition`
- Framer Motion: `whileHover={{ scale: 1.02 }}`

**Buttons — secondary outlined**
- Class: `border border-stone-200 text-stone-700 rounded-full px-6 py-3 hover:bg-stone-100 transition`

**Status badges**
- Use the `Badge` component from `src/components/ui/Badge.tsx`
- Always include both colour and a text label (never colour alone)

**Focus rings**
- All interactive elements: `focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500`

---

## Animation Contracts

**Scroll reveal (tombstone cards)**
- Library: GSAP + ScrollTrigger
- From: `{ y: 50, opacity: 0, rotateX: -12 }`
- To: `{ y: 0, opacity: 1, rotateX: 0 }`
- Stagger: 0.08 s per card

**Resurrection sequence**
- Phase 1 Shake (0–300 ms): GSAP x wiggle ±4 px × 3
- Phase 2 Glow (300–700 ms): box-shadow from transparent to violet-300
- Phase 3 Rise (700–1200 ms): y -8 px, scale 1.01, bg stone-100 → white
- Phase 4 Expand (1200–1800 ms): Framer Motion `layout`
- Phase 5 Content (1600–2000 ms): opacity 0 → 1, y 8 → 0

**reduced-motion**: When `prefers-reduced-motion: reduce` is set, skip phases 1–3; jump directly to the expanded state.

**Card hover**
- Tailwind transition: `transition-transform duration-200 hover:-translate-y-1 hover:shadow-md`

**Filter chip active indicator**
- Framer Motion `layoutId="activeChip"` for the sliding background

**AnimatePresence**
- Exiting cards: `{ opacity: 0, scale: 0.8 }`
- Mode: `"popLayout"` on the grid wrapper

---

## Icon Rules

- Use `lucide-react` exclusively. Stroke width: 1.5. Default size: 16–20 px.
- Custom tombstone SVG (intact + crumbled variants) live in `src/components/Graveyard/`.
- Favicon: `https://www.google.com/s2/favicons?domain={domain}&sz=32` with `loading="lazy"`.

---

## Accessibility Rules

- Never communicate state through colour alone — always pair with a text label.
- `aria-live="polite"` on the ingestion progress counter.
- `aria-label` on all icon-only buttons.
- `aria-hidden="true"` on all decorative SVGs.
