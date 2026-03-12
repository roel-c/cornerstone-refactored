# Designer Guide

**Use this guide to:** change styling via Theme Editor or code, add new visual features or overrides, and extend the theme — without breaking the design system or Page Builder. Technical designers and design-focused AI tooling can use it to make modifications or additions effectively. All values use design tokens so Theme Editor stays the source of truth.

For implementation details (file map, adding Page Builder settings, contributor rules), see **[DEVELOPER.md](DEVELOPER.md)**.

---

## Where styles live (quick)

- **Rebuild** (`assets/scss/rebuild/`) — Theme core: tokens, grid, typography, components, layouts. Shared look and feel.
- **Custom** (`assets/scss/custom/`) — Site-specific features and overrides. Add new partials here and import in `_custom.scss`.
- **Entry** — `theme.scss` imports only rebuild + custom. Don’t add top-level imports unless you’re adding a new layer.

---

## How styling works

All visual values (colors, fonts, spacing, borders) come from **design tokens** — CSS variables that are filled from the theme’s **Theme Editor** settings. Changing a token in one place updates it everywhere that uses it.

- **Theme Editor (no code):** Many colors, fonts, and sizes are editable in BigCommerce Admin → Storefront → My Themes → Customize. Changes there flow into the tokens and affect the whole storefront.
- **Code (tokens only):** New or one-off styles should use the same tokens (`var(--color-primary)`, `var(--space-4)`, etc.) so the site stays consistent and Theme Editor still controls the main knobs.

---

## How to impact styling

### 1. Use Theme Editor first

In **Customize** you can change:

- **Colors:** Body background, text, headings, links, buttons, header/footer, navigation, carousel, alerts, etc.
- **Fonts:** Body and heading font families (including Google Fonts).
- **Sizes:** Root font size, heading sizes (h1–h6), logo size, product/category image sizes.
- **Layout:** Logo position, product grid columns, homepage carousel and product counts, and more.

These map to **tokens** used across the theme. Prefer changing settings here before touching code.

### 2. Add or tweak styles in the custom layer

For **site-specific** look and feel (promos, banners, custom sections, overrides):

- **Where:** `assets/scss/custom/`
- **How:** Add a new file (e.g. `_my-feature.scss`), write styles using **only** token variables (see table below), then add `@import "my-feature";` in `_custom.scss`.
- **Example:** See `_example-feature.scss` in that folder for the pattern.

**Rule:** Use `var(--token-name)` for colors, spacing, and type. Do not hardcode hex colors or arbitrary pixel spacing; it breaks consistency and Theme Editor control.

### 3. Change existing component styles (advanced)

If you need to change how a **shared component** looks (e.g. buttons, cards, header, footer):

- **Where:** `assets/scss/rebuild/components/` (one file per component) or `rebuild/layouts/`.
- **Caution:** These are the core rebuild files. Edit only what you need and keep using tokens. If you’re unsure, add overrides in `custom/` instead so future theme updates don’t overwrite your work.

---

## Token quick reference (for designers)

Use these in custom SCSS so your work stays on-brand and Theme Editor–driven.

| You want… | Use this token (example) |
|-----------|--------------------------|
| Body text color | `var(--color-text)` |
| Muted / secondary text | `var(--color-text-muted)` |
| Headings | `var(--color-heading)` |
| Links | `var(--color-link)`, `var(--color-link-hover)` |
| Primary brand color | `var(--color-primary)` |
| Backgrounds | `var(--color-body-bg)`, `var(--color-surface)`, `var(--header-bg)`, `var(--footer-bg)` |
| Borders | `var(--color-border)`, `var(--border-width)` |
| Spacing (padding/margin) | `var(--space-1)` … `var(--space-12)` (small → large) |
| Fonts | `var(--font-family-body)`, `var(--font-family-heading)` |
| Font sizes | `var(--font-size-base)`, `var(--font-size-sm)`, `var(--font-size-lg)`, `var(--font-size-h1)` … `var(--font-size-h6)` |
| Rounded corners | `var(--radius-sm)`, `var(--radius-md)`, `var(--radius-lg)` |
| Buttons | `var(--button-primary-bg)`, `var(--button-primary-color)`, etc. |

Full token list and how they’re defined: **`assets/scss/rebuild/_tokens.scss`**.

---

## Breakpoints (responsive behavior)

Use these so your custom styles match the rest of the theme:

| Name | Min width | Typical use |
|------|-----------|-------------|
| Narrow | 360px | Very small phones |
| Tablet | 541px | Tablets, large phones |
| Desktop | 801px | Desktop layout, sidebars |
| Wide | 1025px | Large desktops |

Example:

```scss
.my-block {
    padding: var(--space-4);
    @media (min-width: 801px) {
        padding: var(--space-6);
    }
}
```

---

## Extending the theme

### New visual feature (e.g. promo banner, custom section)

1. Add `assets/scss/custom/_my-feature.scss`.
2. Use only tokens (see table above) and the breakpoints above.
3. In `_custom.scss`, add: `@import "my-feature";`
4. In your template or Page Builder widget, use the class names you defined (e.g. `.my-feature`).

### New Theme Editor setting (e.g. “Accent color”)

Requires **config + schema + token + usage**:

1. **config.json** — Add the key and default under `settings`.
2. **schema.json** — Add the entry so it appears in Theme Editor (see existing entries for structure).
3. **_tokens.scss** — Add something like: `--color-accent: #{stencilColor("my-accent-color")};`
4. **Your SCSS** — Use `var(--color-accent)` where needed.

A developer can do steps 1–3; you can request the token name and then use it in custom SCSS.

---

## What to avoid

- **Don’t hardcode colors or spacing** in custom or rebuild files. Use tokens so Theme Editor and future rebrands stay consistent.
- **Don’t edit legacy SCSS** under `assets/scss/components/foundation`, `citadel`, `stencil`, or `vendor`. Those paths are not compiled; they’re legacy reference only.
- **Don’t rename or remove** standard class names like `.productView`, `.card`, `.navPages`, `.heroCarousel` — storefront JavaScript depends on them.
- **Don’t add `!important`** in custom or component files unless a developer has agreed (override layer is `_foundation-neutralize.scss` only).

---

## Where to look for more detail

- **Implementation, architecture, and pitfalls:** [DEVELOPER.md](DEVELOPER.md) — file map, adding Page Builder settings, tokens, breakpoints, contributor rules, and refactor context.
- **External:** BC-Customization-Guide **04-THEME-CSS-REBUILD.md** and **05-CUSTOMIZATION-COOKBOOK.md** for the full rebuild blueprint and customization recipes.
