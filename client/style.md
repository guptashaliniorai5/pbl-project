# HostelOS — Neo-Brutalist Design System (`style.md`)

This document defines the strict visual and structural rules for **HostelOS — Smart Hostel Management System** (NIET Greater Noida, Group A15). All UI components, pages, charts, and interactive states MUST adhere to these tokens.

---

## 1. Strict Color Palette (ONLY These 8 Colors)

| Token Name       | Hex       | Tailwind Class        | Usage                                               |
| ---------------- | --------- | --------------------- | --------------------------------------------------- |
| Primary Yellow   | `#ffe17c` | `bg-nb-yellow`        | Hero surfaces, primary highlight sections, CTAs     |
| Deep Charcoal    | `#171e19` | `bg-nb-charcoal`      | Dark surface sections, badges, inverted headers     |
| Sage             | `#b7c6c2` | `bg-nb-sage`          | Secondary accent cards, status chips, calm panels   |
| White            | `#ffffff` | `bg-white`            | Primary card surfaces, modals, inputs               |
| Black            | `#000000` | `bg-black` / `border-black` | All borders, hard shadows, primary buttons, text |
| Muted Gray       | `#f4f4f5` | `bg-nb-muted`         | Problem cards, subtle table rows, secondary panels  |
| Dark Gray        | `#272727` | `bg-nb-dark`          | Connectors, secondary dark cards, dark dividers     |
| Star Yellow      | `#ffbc2e` | `text-nb-star`        | Mess ratings, priority stars, active highlights     |

---

## 2. Typography (Fontshare CDN)

- **Headings**: `'Cabinet Grotesk'`, weights `400–800`, always paired with `tracking-tighter` (`letter-spacing: -0.05em`).
  - Tailwind utility: `font-heading tracking-tighter`
- **Body**: `'Satoshi'`, weight `500`, clean geometric readability.
  - Tailwind utility: `font-body font-medium`

CDN import (in `index.html`):
```html
<link
  href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&f[]=satoshi@500&display=swap"
  rel="stylesheet"
/>
```

---

## 3. Core Neo-Brutalist Utility Classes

- **`.nb-border`**: `border-2 border-black`
- **`.nb-shadow-sm`**: `shadow-[4px_4px_0px_0px_#000000]`
- **`.nb-shadow-md`**: `shadow-[8px_8px_0px_0px_#000000]`
- **`.nb-shadow-lg`**: `shadow-[12px_12px_0px_0px_#000000]`
- **`.nb-btn`**:
  - Base: `bg-black text-white px-8 py-4 border-2 border-black rounded-xl shadow-[8px_8px_0px_0px_#000000]`
  - Motion: `transition-all duration-200 ease-[cubic-bezier(0.175,0.885,0.32,1.275)]`
  - Hover: `hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-[4px_4px_0px_0px_#000000]`
  - Active: `active:translate-x-[8px] active:translate-y-[8px] active:shadow-none`
- **`.nb-dots`**:
  - `32px x 32px` radial dot pattern (`radial-gradient(#000000 1.5px, transparent 1.5px)`) at `10%` opacity for `#ffe17c` yellow sections.

---

## 4. Non-Negotiable Strict Rules

1. **Zero gradients** (`linear-gradient`, `radial-gradient` for color fades, etc. are forbidden; only `.nb-dots` uses crisp dot stops).
2. **Zero blur shadows** (all shadows must have `0px` blur and `0px` spread, solid `#000000`).
3. **Zero glassmorphism** (no `backdrop-blur`, no translucent frosted cards).
4. **Button border-radius never larger than `12px`** (`rounded-xl` maximum; never `rounded-full` or `rounded-2xl` on buttons).
5. **High-contrast borders**: Every card, input, badge, and container uses crisp `2px solid #000000` (`.nb-border`).
