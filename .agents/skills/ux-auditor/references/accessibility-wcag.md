# WCAG 2.1 AA Accessibility & Touch Target Standards

Use this checklist to ensure compliance with international accessibility standards.

---

## 1. Color Contrast Standards (WCAG 2.1 AA)

| Element Type | Minimum Contrast Ratio | Preferred Ratio (AAA) | Notes |
| :--- | :--- | :--- | :--- |
| **Normal Text** (< 18pt or < 14pt bold) | **4.5 : 1** | 7.0 : 1 | Body text, captions, secondary labels |
| **Large Text** (≥ 18pt or ≥ 14pt bold) | **3.0 : 1** | 4.5 : 1 | Headings, hero banners, large badges |
| **UI Components & Icons** | **3.0 : 1** | 4.5 : 1 | Input borders, radio buttons, interactive icons |
| **Disabled Elements** | Exempt | Exempt | Must still remain legible to avoid confusion |

---

## 2. Keyboard Navigation & Focus Indicators

- [ ] **Tab Order**: Does the tab order match the logical visual layout of the page?
- [ ] **Visible Focus**: Does every interactive element (links, buttons, inputs) display a visible outline or ring on `:focus-visible`?
  - *Anti-pattern*: `outline: none` without an alternative focus ring.
  - *Standard*: `focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500`.
- [ ] **Skip Links**: Is there a "Skip to main content" link for keyboard users?
- [ ] **No Keyboard Traps**: Can the user tab into and tab out of all modals, dropdowns, and widgets?

---

## 3. Touch Targets (Mobile & Tablet)

- [ ] **Minimum Dimensions**: Touch targets (buttons, links, icons, form controls) must be at least **44 × 44 CSS pixels** (or 48 × 48 dp on Android).
- [ ] **Target Spacing**: Leave at least 8px padding/margin between adjacent clickable elements to avoid accidental taps.
- [ ] **Hit Area Expansion**: For small 16px or 20px icons, expand the clickable parent padding (`p-2.5` or `p-3`) to satisfy the 44px rule.

---

## 4. Semantic HTML & Screen Readers

- [ ] Use semantic `<button>` tags for actions, and `<a>` tags with `href` for page navigation.
- [ ] Images have descriptive `alt` text; decorative images use `alt=""` or `aria-hidden="true"`.
- [ ] Icon-only buttons must have an `aria-label` (e.g., `<button aria-label="Close dialog"><XIcon /></button>`).
- [ ] Form inputs are linked to `<label>` elements via `id` and `for` (or `htmlFor`).
- [ ] Dynamic error messages use `aria-live="polite"` or `role="alert"`.
