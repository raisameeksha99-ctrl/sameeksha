# Design Tokens & CSS Custom Properties Template

Use this drop-in CSS snippet to implement a semantic design token system across light and dark modes.

---

## 1. CSS Custom Properties (`index.css` or `globals.css`)

```css
:root {
  /* Color Tokens - Light Mode */
  --bg-canvas: #f8fafc;
  --surface-card: #ffffff;
  --surface-hover: #f1f5f9;
  --border-subtle: #e2e8f0;
  --border-strong: #cbd5e1;

  --color-primary: #6366f1;
  --color-primary-hover: #4f46e5;
  --color-primary-foreground: #ffffff;

  --color-accent: #06b6d4;
  --color-destructive: #ef4444;
  --color-success: #10b981;

  --text-primary: #0f172a;
  --text-muted: #64748b;
  --text-on-primary: #ffffff;

  /* Typography Scale */
  --font-heading: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* Elevation Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);

  /* Radii */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
}

/* Dark Mode Tokens */
[data-theme='dark'],
.dark {
  --bg-canvas: #090d16;
  --surface-card: #111827;
  --surface-hover: #1e293b;
  --border-subtle: #1e293b;
  --border-strong: #334155;

  --color-primary: #818cf8;
  --color-primary-hover: #6366f1;
  --color-primary-foreground: #090d16;

  --color-accent: #22d3ee;
  --color-destructive: #f87171;
  --color-success: #34d399;

  --text-primary: #f8fafc;
  --text-muted: #94a3b8;
  --text-on-primary: #090d16;

  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.5);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.4);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.6);
}
```

---

## 2. Tailwind Configuration Integration (`tailwind.config.js`)

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--surface-card)',
          hover: 'var(--surface-hover)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        brand: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          foreground: 'var(--color-primary-foreground)',
        },
        muted: 'var(--text-muted)',
      },
      fontFamily: {
        heading: ['var(--font-heading)'],
        body: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
    },
  },
};
```
