# UI Redesign — Design

**Date:** 2026-02-21

## Overview

Replace all scattered inline styles with a single global CSS file (`client/src/index.css`) using CSS custom properties. Apply Inter font via Google Fonts. Target aesthetic: clean, minimal, professional.

---

## CSS Tokens (`index.css`)

```css
--color-bg:       #f8f9fa
--color-surface:  #ffffff
--color-border:   #e5e7eb
--color-text:     #111827
--color-muted:    #6b7280
--color-accent:   #4f46e5
--color-danger:   #ef4444
--radius-sm:      6px
--radius-md:      10px
--shadow-sm:      0 1px 3px rgba(0,0,0,0.08)
--shadow-md:      0 4px 12px rgba(0,0,0,0.10)
```

Inter loaded from Google Fonts. Base: `font-size: 16px`, `line-height: 1.5`.

---

## Home Page

- Full-height gray background (`--color-bg`)
- Centered white card with `shadow-md`, `radius-md`, max-width `440px`
- H1 semibold, subtitle muted
- Full-width input with focus ring (accent color)
- Primary button: accent background, white text, hover darker

---

## Board Layout

- Sticky header: session title left, participants right, `border-bottom`
- Three columns below in a flex row, full remaining height
- Each column: white background, `shadow-sm`, `radius-md`, padding `1.25rem`
- Column header: semibold label + muted count badge (gray pill)
- "+" Add card button: ghost style, muted text, hover shows subtle background

---

## Cards

- White surface, `shadow-sm`, `radius-sm`
- Hover: lifts to `shadow-md`, `transition: box-shadow 150ms`
- Delete button: hidden (`opacity: 0`) by default, fades in on card hover
- Delete: red text, no border, hover shows light red background pill

---

## JoinModal

- Overlay: `rgba(0,0,0,0.4)` with `backdrop-filter: blur(4px)`
- White panel: `shadow-md`, `radius-md`, max-width `360px`, padding `2rem`
- Full-width input + full-width primary button

---

## ParticipantsBar

- Moves into sticky board header (right side)
- Pills: accent dot + name, light gray background, `radius: 999px`, `font-size: 0.8rem`

---

## Interactive States

- All transitions: `150ms ease`
- Input/textarea focus: `outline: 2px solid var(--color-accent)`, `outline-offset: 2px`
- Button disabled: `opacity: 0.5`, `cursor: not-allowed`
- Primary button hover: darker accent (`#4338ca`)

---

## Implementation Approach

- Add `client/src/index.css` with all tokens, resets, and component classes
- Import it in `client/src/main.jsx`
- Replace inline styles in all 6 component/page files with CSS class names
- No new dependencies
