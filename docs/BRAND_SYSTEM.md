# Astrivix Corp. — Brand Identity & Daylight Studio Ceramic System

**System Version:** `3.0` (`Daylight Studio Ceramic`)  
**Brand Entity:** Astrivix Corp. — Private Executive ERP & Operations Workspace  
**Design Archetype:** Light Architectural Precision / Operational Clarity  

---

## 1. Brand Strategy & Core Metaphor

- **Category:** Private Enterprise ERP, Revenue Operations & Staff Execution Workspace
- **Audience:** Founding Executives (Operations & Growth) and Cross-Functional Execution Staff
- **Brand Promise:** *Clarity at every operational layer.*
- **Visual Metaphor:** **Architectural Precision (`A` + Caliper Frame / Orbital Cut)** — two opposing corner caliper brackets enclosing a monolithic `A` chevron with a detached negative-space keystone and balanced orbital reference nodes. It communicates structural order, measured execution, and high-trust institutional clarity without decorative noise.

---

## 2. Logo System & Grid Construction

### 2.1 Primary Component & SVG Assets

| Asset | Path | Purpose |
|---|---|---|
| React Component | `src/components/brand/AstrivixMark.tsx` | Primary UI component (`variant`: `mark` \| `lockup` \| `wordmark`, `tone`: `ceramic` \| `obsidian`, `size`: `16`–`96+`) |
| Standalone Mark | `public/brand/astrivix-mark.svg` | Canonical `64×64` ceramic-ink vector mark |
| Horizontal Lockup | `public/brand/astrivix-lockup.svg` | `280×64` mark + `ASTRIVIX` wordmark + `CORP. WORKSPACE` descriptor |
| Browser Favicon | `public/brand/astrivix-favicon.svg` | `#0f172a` obsidian rounded tile (`rx=16`) with crisp `#ffffff` mark |
| Identity Overview Board | `public/brand/astrivix-brand-board.svg` | `1200×800` 2×3 `/brandkit` visual specification board |

### 2.2 `64×64` Construction Geometry

- **Grid:** `64 × 64` unit square divided into `8`-unit modular increments (`16`, `32`, `48`).
- **Caliper Brackets:** `4px` rounded strokes (`strokeLinecap="round"`) anchored at `(10, 10)` to `(29, 10)` / `(10, 29)` and `(54, 54)` to `(35, 54)` / `(54, 35)` with `8px` corner radii.
- **Orbital Nodes:** `r=2.75` geometric reference anchors at `(49, 15)` and `(15, 49)` at `35%` primary ink opacity (`50%` on obsidian surfaces).
- **`A` Monogram:** Symmetric chevron peaking at `(32, 14)` and spanning `x=15..49` at baseline `y=50`, paired with a floating keystone (`y=40.5..45`) separated by clean negative space.
- **Stroke-to-Scale Legibility:** At `16px` icon scale, the `4px` caliper stroke maps to `1.0px` physical CSS pixels, remaining crisp without sub-pixel muddiness.

### 2.3 Clear Space & Sizing Rules

- **Minimum Clear Space:** `0.25 × W` (equal to `16` grid units on a `64×64` mark) on all four sides.
- **Minimum Rendered Size:**
  - `mark`: `16px × 16px` (inline badge/favicon), `28px–40px` (sidebar/header), `48px–64px` (login portal).
  - `lockup`: `24px` mark height minimum so the `CORP. WORKSPACE` monospace descriptor remains legible.
- **Prohibited Treatments:**
  - Never place white-on-transparent raster PNGs (`/astrivixwhitetransprnts.png`) on ceramic light surfaces.
  - Never apply neon drop-shadows, RGB glows, or unapproved gradients to the mark.
  - Never stretch, skew, or recolor the mark outside `ceramic` (`#0f172a`) and `obsidian` (`#ffffff` on `#0f172a`).

---

## 3. Daylight Studio Ceramic Color System

Astrivix Corp. enforces a strict **Daylight Studio Ceramic** surface hierarchy with **zero neon colors** and **zero dark-mode inversion**.

### 3.1 Core Surface & Ink Tokens

| Token | CSS Variable | Hex / Value | Usage |
|---|---|---|---|
| Canvas | `--bg-canvas` | `#eaedf2` | Outer application viewport & structural backdrop |
| Shell | `--bg-shell` | `#f8fafc` | Navigation sidebar, top bar, secondary rails |
| Surface Card | `--bg-surface` | `#ffffff` | Primary interactive cards, tables, modals (`1px solid rgba(15, 23, 42, 0.08)`) |
| Subtle Well | `--bg-subtle` | `#f1f5f9` | Icon wells, segmented filter tracks, table headers |
| Primary Ink & Action | `--ink-primary` | `#0f172a` | Primary typography, active action pills, primary SVG mark |
| Secondary Ink | `--ink-secondary` | `#475569` | Body copy, metadata, table descriptions |
| Muted Ink | `--ink-muted` | `#64748b` | Section kickers, timestamps, monospace labels |
| Ceramic Hairline | `--border-hairline` | `rgba(15, 23, 42, 0.08)` | Crisp 1px card, divider, and input boundaries |

### 3.2 Matte Semantic Badges (Strictly Restrained)

| State | Background | Text Ink | Border |
|---|---|---|---|
| Success / Verified / Paid | `#ecfdf5` | `#065f46` | `rgba(6, 95, 70, 0.14)` |
| Pending / Review / Warning | `#fffbeb` | `#92400e` | `rgba(146, 64, 14, 0.14)` |
| Restricted / Overdue / Alert | `#fff1f2` | `#9f1239` | `rgba(159, 18, 57, 0.14)` |
| Info / Active SLA / Sync | `#eff6ff` | `#1e40af` | `rgba(30, 64, 175, 0.14)` |

### 3.3 Forbidden Colors (Zero-Tolerance Audit Rule)

The following dark/neon colors are strictly banned across all CSS, SVG, and TSX files:  
`#000000`, `#0c0d14`, `#0d0f17`, `#14171f`, `#11121d`, `#111622`, `#a3e635`, `#00ff*`, `lime-400`, `cyan-400`, `purple-500`, `fuchsia-*`.

---

## 4. Typography & Numeric Discipline

- **Primary Sans (`--font-geist-sans`):** `Geist` — headings (`font-bold` / `font-extrabold`, tight tracking `-0.02em`), navigation items, and body copy.
- **Technical Monospace (`--font-geist-mono`):** `Geist Mono` — employee IDs (`007`, `003`, `AST-001`), timestamps, SLA indicators, section kickers (`uppercase tracking-wider`), and financial/audit telemetry.
- **Tabular Numerals:** Apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) on all currency totals, invoice numbers, percentages, and live counters so columns never jitter during updates.

---

## 5. Ceramic Elevation & Surface Rules

- **Primary Card (`.light-studio-card` / `.glass-card`):**
  - Fill: `#ffffff`
  - Border: `1px solid rgba(15, 23, 42, 0.08)`
  - Radius: `24px`–`28px` (`rounded-3xl` / `rounded-[28px]`)
  - Shadow: `0 10px 30px rgba(15, 23, 42, 0.04)` (hover: `0 16px 40px rgba(15, 23, 42, 0.07)`)
- **Primary Action Pill (`.btn-black-pill`):**
  - Fill: `#0f172a`, Ink: `#ffffff`, Radius: `9999px` (`rounded-full`)
  - Hover: `#1e293b` with subtle `-1px` lift
- **Secondary Action / Segmented Control:**
  - Track: `#f1f5f9` with `1px solid rgba(15, 23, 42, 0.08)`
  - Active Tab: `#ffffff` with `#0f172a` text and `0 1px 2px rgba(15, 23, 42, 0.06)`
