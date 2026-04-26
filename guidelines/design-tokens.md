# Design tokens and migration guide

This file documents the color, typography and spacing tokens used in the project and shows concrete snippets to replace hard-coded values.

## Palette (canonical tokens)
- Primary: `--brand` = #1d2e6b
- Primary foreground: `--brand-foreground` = #1A2B42 (dark mode override: #fbf9f1)
- On-Brand (text on brand backgrounds): `--on-brand` = #ffffff (dark mode: uses `--brand-foreground`)
- Background: `--background` = #ffffff (dark: #000000)
- Card: `--card` = #ffffff
- Input background: `--input-background` = #f3f3f5
- Muted: `--muted` = #ececf0
- Accent: `--accent` = #e9ebef
- Border: `--border` = rgba(0,0,0,0.1)
- Destructive: `--destructive` = #d4183d
- Success background: `--success-bg` = #D1FAE5
- Success foreground: `--success-foreground` = #2D8B57

(See full token list in `src/styles/theme.css`)

## Typography
- Body font: `--font-regular` -> Lato (weights 400/700)
- Display / bold font: `--font-bold` -> Poppins (weights 400/600/700)
- Base font-size: `--font-size` = 16px
- Use Tailwind utilities for sizes (e.g. `text-2xl`, `text-lg`), and rely on `.font-medium` / `.font-bold` to switch to `--font-bold`.

## Spacing & Radius
- Card radius: `--radius` = 0.625rem (~10px)
- Card padding used on login: `p-8` (~2rem)
- Box shadow convention: `0 1px 3px rgba(0,0,0,0.1)` (used on cards)

## How to replace hard-coded colors (examples)
- Button background (primary):

```jsx
<button style={{ backgroundColor: 'var(--brand)', color: 'var(--color-on-brand)' }}>...
```

- Text on brand background:

```jsx
<h1 style={{ color: 'var(--color-on-brand)' }}>Titre</h1>
```

- Card background and border:

```jsx
<div style={{ backgroundColor: 'var(--color-card)', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderRadius: 'var(--radius)' }}>
```

- Input field:

```jsx
<input style={{ backgroundColor: 'var(--color-input-background)', borderColor: 'var(--color-border)', outlineColor: 'var(--brand)' }} />
```

- Success block (icons & background):

```jsx
<div style={{ backgroundColor: 'var(--color-success-bg)' }}>
  <Icon style={{ color: 'var(--color-success-foreground)' }} />
</div>
```

## Migration steps (apply to a page)
1. Open the component file and search for hex color literals (`#...`) or `rgb/rgba` inline styles. Use a regex like `#[0-9A-Fa-f]{3,6}` to find candidates.
2. For each literal, pick the closest token from the palette above:
   - Whites/very-light backgrounds -> `var(--color-accent)` or `var(--color-muted)`
   - Primary blue shades -> `var(--brand)`
   - Dark blue text -> `var(--brand-foreground)`
   - Success greens -> `var(--color-success-foreground)` / `var(--color-success-bg)`
3. Replace the inline literal with `var(--your-token)`.
4. If a needed token doesn't exist (e.g. a success color), add it in `:root` in `src/styles/theme.css` and expose it under the `@theme inline` mapping (we added `--success-bg` / `--success-foreground`).
5. Use Tailwind utility classes where possible for spacing and typography, and prefer token-based inline styles only for colors that depend on theme variables.
6. Run the dev server and visually verify pages in light and dark modes.

## Example quick-find-and-replace mapping
- `#ffffff` -> `var(--color-on-brand)` (when used on top of brand) or `var(--color-card)` (when used as background of a card)
- `#1A2B42` -> `var(--brand-foreground)`
- `#F5F7FA` -> `var(--color-accent)`
- `#D1FAE5` -> `var(--color-success-bg)`
- `#2D8B57` -> `var(--color-success-foreground)`

## Notes
- Dark mode overrides live in `.dark` in `src/styles/theme.css`.
- Prefer the `--color-*` aliases where provided (they map to the canonical tokens and are the ones we've used in components).

---
Created to help apply the Login design consistently across pages. If you want, I can run automated replacements for other components (`SuccessTransition`, `PatientsList`, etc.) and open a PR with all changes.
