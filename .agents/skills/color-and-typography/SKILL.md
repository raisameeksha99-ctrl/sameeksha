---
name: color-and-typography
description: >-
  Use this skill when choosing font combinations, building color palettes, designing design tokens,
  establishing visual hierarchy, configuring typography scales, or defining dark/light mode themes.
---

# Color & Typography Design System Skill

This skill provides expert guidance for pairing fonts, generating accessible and harmonious color palettes, establishing clear typographic scales, and structuring design tokens for modern web and mobile applications.

---

## 1. Typography System Foundations

### A. The Golden Rules of Web Typography
1. **Never use more than 2-3 font families**:
   - 1 Display/Heading font (high personality).
   - 1 Body font (high legibility at 14–16px, open counters, distinguished letter shapes).
   - *Optional*: 1 Monospace font (code blocks, financial tables, metrics).
2. **Letter Spacing (Tracking)**:
   - **Large Display Titles (≥ 32px)**: Tighten tracking (`letter-spacing: -0.02em` to `-0.04em`). Large letters appear spaced out if tracking is left at 0.
   - **Small Uppercase Labels (≤ 12px)**: Expand tracking (`letter-spacing: 0.05em` to `0.1em`, `text-transform: uppercase`).
   - **Body Copy (14–18px)**: Keep default or slightly relaxed (`letter-spacing: normal` or `-0.01em`).
3. **Line Height (Leading)**:
   - **Headings (24px–64px)**: Tight line height (`1.1` to `1.25`).
   - **Body Paragraphs**: Comfortable reading leading (`1.5` to `1.65`).
   - **Short Labels / Badges**: Snug line height (`1.0` to `1.2`).
4. **Max Line Length (Measure)**:
   - Keep paragraph widths between **45 to 75 characters per line** (approx `max-w-prose` or `65ch`). Longer lines cause eye fatigue when jumping to the next line.

### B. Typographic Scale (Type Scale Ratio)
Use standard mathematical ratios to avoid random pixel sizes:

| Token | Ratio: Perfect Fourth (1.333) | Ratio: Major Third (1.250) | Usage |
| :--- | :--- | :--- | :--- |
| `text-xs` | 12px (0.75rem) | 12px (0.75rem) | Badges, captions, timestamps |
| `text-sm` | 14px (0.875rem) | 13px (0.8125rem) | Secondary labels, table data |
| `text-base`| 16px (1.0rem) | 16px (1.0rem) | Standard body copy |
| `text-lg` | 21px (1.333rem) | 20px (1.25rem) | Lead paragraphs, card titles |
| `text-xl` | 28px (1.777rem) | 25px (1.563rem) | Section headings (H3) |
| `text-2xl`| 37px (2.369rem) | 31px (1.953rem) | Page headings (H2) |
| `text-3xl`| 50px (3.157rem) | 39px (2.441rem) | Hero titles (H1) |

---

## 2. Color System & Palette Rules

### A. The 60-30-10 Distribution Rule
- **60% Dominant (Surface/Background)**: Neutral canvas (e.g., `#09090b` dark or `#fafafa` light). Provides breathing room.
- **30% Secondary (Cards, Borders, Typography)**: Structure elements (e.g., `#18181b` card fills, `#27272a` borders, `#f4f4f5` text).
- **10% Accent / Primary**: The focal brand color (e.g., Vibrant Indigo `#6366f1` or Emerald `#10b981`). Used exclusively for CTAs, active links, and progress states.

### B. Dark Mode Elevation (Avoid Pure `#000000`)
Pure black `#000000` causes high eye strain and makes drop shadows invisible. Use elevation tiers:
- **Level 0 (Canvas Base)**: `#090d16` or `#0a0a0c`
- **Level 1 (Cards, Sidebars)**: `#111625` or `#141418`
- **Level 2 (Popovers, Modals, Hovered Cards)**: `#1a2035` or `#1e1e24`
- **Level 3 (Tooltips, Floating Bars)**: `#242c47` or `#2b2b34`

### C. Contrast Verification (WCAG AA Compliance)
Always ensure foreground text against surface achieves at least:
- **4.5:1** for body text.
- **3.0:1** for large titles and UI component borders.
- Never place bright neon text on light gray backgrounds, or dark navy text on dark slate surfaces.

---

## 3. Workflow for Selecting Combinations

1. **Step 1: Determine Brand Archetype**:
   - Modern Tech / SaaS
   - Luxury / Editorial
   - Bold / Creative Studio
   - Friendly / Consumer / Wellness
2. **Step 2: Pick Font Pairing**:
   - Select from [Curated Font Pairings Reference](./references/font-pairings.md).
3. **Step 3: Pick Color Palette**:
   - Select from [Curated Color Palettes Reference](./references/color-palettes.md).
4. **Step 4: Output Semantic Tokens**:
   - Format into CSS Custom Properties or Tailwind Config using [Design Tokens Template](./references/design-tokens-template.md).

---

## 4. References

- [Curated Font Pairings & Google Fonts Links](./references/font-pairings.md)
- [Curated Color Palettes & Archetypes](./references/color-palettes.md)
- [Design Tokens & CSS Variables Template](./references/design-tokens-template.md)
