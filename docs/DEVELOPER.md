# Developer Guide

**Use this doc to:** (1) get a concise breakdown of what we did, why, and what we gained; (2) rebuild or reproduce this refactor in one pass — architecture, decisions, and implementation are below in order.

---

## 1. At a glance — what we did, why, and what we gained

**What we did:** We refactored a Cornerstone theme by replacing the stock Foundation/Citadel CSS stack with a single **token-based rebuild layer**. We moved ~440 lines of defensive `!important` overrides out of a “neutralizer” file into the correct component/layout files (without `!important`), aligned critical CSS with tokens, stubbed legacy Slick SCSS, and documented legacy SCSS that is not compiled. Storefront behavior is unchanged; the visual system is one clear layer driven by design tokens.

**Why we did it:** To get a modern, maintainable design system with one CSS entry point, one canonical place for each style, and no cascade wars with a framework that was not even in the build. The neutralizer was a leftover; we proved Foundation/Citadel are not compiled and removed the need for it.

**Positive gains:**

- **Page Builder remains the source of truth** — Theme Editor (Customize) still drives colors, fonts, and key layout settings. All rebuild components use `var(--token)` so changing a setting updates the whole storefront. No disconnect between “theme settings” and “code.”
- **Single source of truth** — Every layout and type rule lives in one file (typography, grid, product grid, page, header, footer, etc.). No duplicate overrides or neutralizer bloat.
- **Predictable cascade** — No `!important` in component/layout files; the neutralizer is only a small optional stub for rare platform/Theme Editor overrides.
- **Easier to extend** — Custom layer (`assets/scss/custom/`) plus tokens make it straightforward to add site-specific features that stay on-brand and Theme Editor–driven.
- **Clear build** — `theme.scss` imports only `rebuild/rebuild` + `custom/custom`. No Foundation or Citadel in the bundle.

The rest of this document gives enough context for a senior developer or AI to **reproduce this refactor in one pass**: summary table, decisions, pitfalls, architecture, where everything lives, tokens, how to add components or Page Builder settings, and **replicable fixes** (§18): swatch images, product tile/card images, search display (overlay/backdrop/panel), and product modifier option list layout.

---

## 2. What this repo is

A **refactored BigCommerce Cornerstone (Stencil) theme** that replaces the stock Foundation/Citadel CSS stack with a single, **token-based rebuild layer**. All storefront behavior (Page Builder, cart, checkout, faceted search, modals, carousels) is preserved; the visual system is modernized and simplified.

---

## 3. Refactor summary

| Area | Change |
|------|--------|
| **CSS entry** | `theme.scss` imports only `rebuild/rebuild` + `custom/custom`. No Foundation or Citadel in the build. |
| **Foundation neutralizer** | ~440 lines of `!important` overrides were moved into the correct files (typography, grid, components, layouts) and the neutralizer was replaced with a short optional-override file. |
| **Critical CSS** | Inline critical CSS in `base.html` aligned with design tokens (e.g. container 1280px, padding 1rem). |
| **Slick carousel** | Already replaced by scroll-snap + minimal JS; legacy Slick vendor SCSS was stubbed so the repo has no broken dependency. |
| **Legacy SCSS** | Documented as not compiled; see §9 below. |

---

## 4. Major decisions and why

1. **Move neutralizer rules instead of deleting them** — Layout and type needed one canonical place. Rules were moved into the correct rebuild files **without** `!important` so the cascade stays predictable.

2. **Keep the neutralizer file as a stub** — If the platform or Theme Editor ever injects styles we need to override, we have a single place to add those selectors (with a brief comment). Use `!important` there only if needed.

3. **Do not compile Foundation/Citadel** — The theme never imported them in `theme.scss`; the neutralizer was a leftover. We verified and removed the need for it.

4. **Token-align critical CSS** — Inline shell and full stylesheet use the same values (e.g. `--container-max`) to avoid surprises when the full CSS loads.

5. **Custom layer for site-specific styles** — `assets/scss/custom/` is the extension point. New features go there and use design tokens only.

---

## 5. Pitfalls and limitations

- **Legacy SCSS** is still in the repo (`components/foundation`, `citadel`, `stencil`, `vendor`). It is **not** compiled. Don’t import from those paths. See §10.

- **Stencil compiles SCSS** (`stencil start` / `stencil bundle`). JS is built with Webpack (`npm run build`). Run both in your workflow; theme CSS is not built by Webpack.

- **Required class names** (e.g. `.productView`, `.card`, `.navPages`, `.heroCarousel`) are used by stock JS. Don’t rename or remove them. See the compendium **04-THEME-CSS-REBUILD.md** §3 for the full list.

- **Checkout styles** live in `assets/scss/optimized-checkout.scss` and are separate from `theme.scss`. Don’t rename optimized-checkout classes.

- **node-sass / Stencil SCSS:** Avoid `min()` / `max()` with mixed units; use `clamp()` instead. See compendium §4 for pipeline constraints.

- **If layout or type regresses** after a platform or Theme Editor change, add **only the affected selector(s)** to `_foundation-neutralize.scss` with a one-line comment. Use `!important` there only if needed.

---

## 6. Why the refactor happened

Goals:

1. **Modern design and structure** — Move away from the default “BigCommerce” look with a single, token-based design system (no Foundation/Citadel).
2. **Lighter and more maintainable** — One clear CSS entry point, no cascade “wars” with a framework that was no longer in the build.

The latest pass focused on **removing the need for a large neutralizer** and **putting every style in a single canonical place**.

---

## 7. What was removed or changed (detail)

### 7.1 Foundation neutralizer

- **Before:** ~440 lines of `!important` overrides for body, container, product grid, page, headings, footer, header, cart, account, carousels, breadcrumbs, pagination, dropdowns, etc.
- **Reality:** The theme does **not** compile Foundation or Citadel. `theme.scss` only imports rebuild + custom.
- **After:** All those rules were moved into the correct rebuild files without `!important`. `_foundation-neutralize.scss` is now a short comment file; add overrides there only when needed for platform- or Page Builder–injected styles.

### 7.2 Critical CSS

- **Before:** Inline critical CSS in `base.html` used hardcoded container `max-width: 1260px` and `padding: 0 1rem`.
- **After:** Aligned with tokens: container `max-width: 1280px`, padding `1rem` (matches `_tokens.scss`).

### 7.3 Slick carousel

- **Before:** Legacy `vendor/slick/_component.scss` tried to `@import` `slick-carousel`, which is not in `package.json`.
- **After:** That file was replaced with a comment stub; carousel is handled by rebuild (scroll-snap).

### 7.4 Legacy SCSS

- Unchanged on disk but documented as not compiled. See §10.

---

## 8. Current architecture

### 8.1 CSS entry and layers

- **Entry:** `assets/scss/theme.scss` imports only:
  1. `rebuild/rebuild` — full rebuild stack  
  2. `custom/custom` — site-specific features  

- **Rebuild stack** (`rebuild/_rebuild.scss`) order:
  1. Base: `_reset`, `_tokens`, `_utilities`, `_grid`, `_typography`, `_forms`, `_buttons`  
  2. Mobile: `_mobile`  
  3. Components: all files in `rebuild/components/*`  
  4. Layouts: all files in `rebuild/layouts/*`  
  5. Performance: `_performance`  
  6. Overrides: `_foundation-neutralize` (last, optional)

### 8.2 Where layout and type live

| Concern | File(s) |
|--------|--------|
| Body, headings, definition lists | `rebuild/_typography.scss` |
| Container, row/columns | `rebuild/_grid.scss` |
| Product grid (`.productGrid`, `.product`) | `rebuild/components/_product-grid.scss` |
| Page layout (`.page`, `.page-content`, `.page-sidebar`) | `rebuild/layouts/_page.scss` |
| Footer layout | `rebuild/components/_footer.scss` |
| Header / nav | `rebuild/components/_header.scss` |
| Product view, cart, account, carousels, breadcrumbs, pagination, etc. | Respective files in `rebuild/components/` or `rebuild/layouts/` |
| Dropdown positioning | `rebuild/_utilities.scss` |
| Coupon form font-size | `rebuild/_forms.scss` |

Page Builder and tokens: Theme Editor values flow from **config.json** → **`_tokens.scss`** (via `stencilColor()`, `stencilFontFamily()`, etc.) → CSS custom properties. Components use `var(--token-name)` only.

---

## 9. What to do after pulling this refactor

1. Run the theme locally (`stencil start` or your usual process) and run through main flows: home, category, product, cart, account, search. Confirm layout and typography match expectations.
2. If something regresses, add **only the affected selector(s)** to `_foundation-neutralize.scss` with a one-line comment. Use `!important` there only if necessary.
3. Optional: Over time, remove or relocate legacy SCSS dirs (see §10) and update `read_only_files` in `config.json` if desired.

---

## 10. Legacy SCSS (not compiled)

The following directories are **not** imported by `theme.scss` and are not part of the build:

- `assets/scss/components/foundation/`
- `assets/scss/components/citadel/`
- `assets/scss/components/stencil/`
- `assets/scss/components/vendor/` (including slick)
- `assets/scss/settings/citadel/`, `settings/foundation/`, `settings/vendor/`
- Legacy `layouts/` partials (rebuild uses `rebuild/layouts/`)

The active stack is **`theme.scss`** → **`rebuild/rebuild`** + **`custom/custom`**. These legacy paths are in `config.json` under `read_only_files`. They are kept for reference or future cleanup only. A short pointer remains in `assets/scss/README-LEGACY.md`. (Section number for “see §9” in pitfalls is now §10.)

---

## 11. Where styles live

- **Rebuild (theme core):** `assets/scss/rebuild/` — Tokens, reset, grid, typography, forms, buttons, components, layouts. Edit here for shared layout or component styling.
- **Custom (site-specific):** `assets/scss/custom/` — Composable features and overrides. Add new partials here and `@import` them in `_custom.scss`. See `_example-feature.scss` for the pattern.
- **Entry:** `assets/scss/theme.scss` — Imports only rebuild + custom. Do not add new top-level imports unless adding a new layer.

---

## 12. Design tokens (required)

All colors, spacing, type, and layout values must come from **tokens** so Theme Editor and one source of truth stay in sync.

**Definitions:** In **`rebuild/_tokens.scss`** as CSS custom properties on `:root`, filled from `config.json` via Stencil helpers: `stencilColor()`, `stencilFontFamily()`, `stencilFontWeight()`, `stencilNumber()`, `stencilString()`.

**Usage:** Always use `var(--token-name)`; do not hardcode hex, rem, or px for theme values.

**Common tokens:**

| Use case | Token examples |
|----------|-----------------|
| Text | `--color-text`, `--color-text-muted`, `--color-heading`, `--color-link`, `--color-link-hover` |
| Backgrounds | `--color-body-bg`, `--color-surface`, `--header-bg`, `--footer-bg` |
| Spacing | `--space-1` … `--space-12` (0.25rem … 6rem) |
| Type | `--font-family-body`, `--font-family-heading`, `--font-size-base`, `--font-size-xs` … `--font-size-h6`, `--font-weight-body`, `--font-weight-heading` |
| Layout | `--container-max`, `--container-padding`, `--grid-gap`, `--sidebar-width` |
| Borders | `--border-width`, `--color-border`, `--radius-sm`, `--radius-md`, `--radius-lg` |
| Buttons | `--button-primary-bg`, `--button-primary-color`, etc. (see `_tokens.scss`) |

---

## 13. Breakpoints

| Name | Min width | Use |
|------|-----------|-----|
| Narrow | 360px | Small phones |
| Tablet | 541px | Tablets, large phones |
| Desktop | 801px | Desktop layout, sidebars |
| Wide | 1025px | Large desktops |

Use these consistently in rebuild and custom SCSS.

---

## 14. Adding a new Page Builder setting

1. **config.json** — Add the key and default under `settings` (and in any `variations` if needed).
2. **_tokens.scss** — Add a custom property, e.g. `--my-color: #{stencilColor("my-color-key")};` (or `stencilNumber`, `stencilFontFamily`, etc.).
3. **schema.json** — Add the schema entry so the setting appears in Theme Editor (see existing entries for structure).
4. **Component** — Use `var(--my-color)` (or the token you added) in the relevant rebuild or custom SCSS file.

---

## 15. Adding a new custom feature (custom layer)

1. Create a new partial, e.g. `assets/scss/custom/_my-feature.scss`.
2. Use only design tokens (`var(--*)`); no hardcoded colors or spacing.
3. In `assets/scss/custom/_custom.scss`, add: `@import "my-feature";`

Use `_example-feature.scss` as a template.

---

## 16. File-by-file map (rebuild)

| File | Purpose |
|------|--------|
| `_reset.scss` | Modern CSS reset |
| `_tokens.scss` | All design tokens (Page Builder → CSS variables) |
| `_utilities.scss` | Utility classes, dropdown positioning, visibility helpers |
| `_grid.scss` | `.container`, `.row`, `.columns`, container padding |
| `_typography.scss` | `body`, headings, lists, `.page-heading`, `.definitionList` |
| `_forms.scss` | Base form styles, coupon form font-size |
| `_buttons.scss` | Button base styles |
| `_mobile.scss` | Mobile-specific overrides |
| `components/*.scss` | One file per UI component (header, footer, cart, product-grid, carousel, etc.) |
| `layouts/*.scss` | Page-level layout (container, page, sidebar, brands, product-list) |
| `_performance.scss` | Content-visibility and performance hints |
| `_foundation-neutralize.scss` | Optional overrides only (e.g. for injected styles) |

---

## 17. Rules for contributors

- **Colors:** Use `var(--token)` from `_tokens.scss` only; no hex in components.
- **Spacing:** Use `var(--space-*)`; avoid hardcoded rem/px for layout.
- **Font size/weight:** Use `var(--font-size-*)`, `var(--font-weight-body)`, `var(--font-weight-heading)`.
- **Borders:** Use `var(--border-width)`, `var(--color-border)`, `var(--radius-*)`.
- **!important:** Use only in `_utilities.scss` (e.g. visibility helpers) or in `_foundation-neutralize.scss` when overriding injected styles. Do not use in normal component or layout files.

---

## 18. Replicable fixes (swatch, product tiles, search display, modifier list)

Significant effort went into several UI fixes. Documenting them here so they can be reproduced in one pass: swatch images (no blur), product tile/card images (inset and scaling), search display (full-viewport overlay and panel), and product modifier option list layout.

### 18.1 Swatch images (no blur, correct scale)

**Problem:** Small swatch thumbnails (variant and modifier) were blurry because the theme requested 22×22 (`swatch_option_size`) but the CSS displayed them at 32px+ (min 2rem), so the image was upscaled. Expanded preview and product-list modifier images had similar issues.

**Fix — request larger images, then scale down:**

| Context | Template / file | Change |
|--------|------------------|--------|
| **Small swatch (variant + modifier)** | `templates/components/products/options/swatch.html` | Use `getImage image "64x64"` instead of `getImage image "swatch_option_size"` so the small box always scales down (crisp). |
| **Expanded swatch preview** | Same file | Use `getImage image "100x100"` instead of `getImage image 'core-swatch'` for the hover preview. |
| **Product-list modifier (image per option)** | `templates/components/products/options/product-list.html` | On `responsive-img`, add `fallback_size="80w"` and `lqip_size="80w"` so the ~40px container gets at least 80w (sharp at 2x). |
| **Swatch SCSS** | `assets/scss/rebuild/components/_swatch.scss` | Add a short comment that the template requests 64×64 for crisp rendering. Keep `background-size: cover` and `background-position: center` on `.form-option-variant--pattern`. |

**Rule:** Never display a small image larger than its requested size; request at least 2× display size for retina, or match display size and scale down.

### 18.2 Product tile / card images (inset and scaling)

**Problem:** Product images sat flush against the left/right (and sometimes top) edges of the listing container on homepage, category, and search. Quick-search tiles also needed appropriate sizing per breakpoint and centered images on tablet/desktop.

**Fix — single source of truth + breakpoint-specific sizing:**

1. **Token (site-wide inset)**  
   In **`_tokens.scss`** under product cards, add:
   ```scss
   --card-figure-inset: var(--space-3);
   ```
   This is the padding between the product image and the card edges. One place to change it for all product listings.

2. **Base product card**  
   In **`assets/scss/rebuild/components/_product-card.scss`**, on **`.card-figure`** set:
   ```scss
   padding: var(--card-figure-inset) var(--card-figure-inset) 0;
   ```
   (top and sides only; no bottom so the card body sits under the image.)  
   Applies to every product card: homepage, category, search, any grid using `.card`.

3. **Quick-search tiles only**  
   In **`assets/scss/rebuild/components/_search.scss`**, under `.dropdown--quickSearch .quickSearchResults .card`:
   - **Mobile (≤540px):** `.card-img-container` — `aspect-ratio: 4/3`, `width: 100%`, `max-height: 180px`; no extra figure padding (inherits base).
   - **Tablet (541–800px):** `.card-img-container` — `max-height: 120px`, `max-width: 160px`, `width: 100%`, `margin-left: auto`, `margin-right: auto` (centered; block layout, no flex on figure so image doesn’t collapse).
   - **Desktop (801px+):** Same pattern with `max-height: 140px`, `max-width: 187px`, `margin-left: auto`, `margin-right: auto`.
   - **All breakpoints:** `.card-image` — `object-position: center` so the image stays centered as the container scales.  
   Do **not** override `.card-figure` padding in search; it inherits the base token so behavior matches the rest of the site.

**Rule:** Use `--card-figure-inset` for any product card image inset; override only container dimensions or aspect ratio where needed (e.g. quick search), not the figure padding.

### 18.3 Search display (overlay, backdrop, panel)

**Problem:** The quick-search dropdown was a small panel under the header. Content beneath (nav, product cards) stayed visible and clickable when search was open, and on mobile the search panel and result tiles were oddly shaped or too large.

**Fix — full-viewport overlay with backdrop:**

1. **Template** (`templates/components/common/navigation.html`)  
   Wrap the quick-search content in two siblings inside `#quickSearch`:
   - **`.quickSearch-backdrop`** — no `data-prevent-quick-search-close` so clicking it closes search. Place before the panel.
   - **`.quickSearch-panel`** — has `data-prevent-quick-search-close`; wrap the `{{> components/common/quick-search}}` partial inside it.  
   Remove `data-prevent-quick-search-close` from the outer `#quickSearch` div so the backdrop can receive close clicks.

2. **Header SCSS** (`assets/scss/rebuild/components/_header.scss`) — `.dropdown--quickSearch`:
   - **When closed:** Keep existing dropdown styling (position absolute, etc.).
   - **When `.is-open`:** `position: fixed`, `inset: 0`, `z-index: var(--z-overlay)`, `display: flex`, `justify-content: flex-end`, `background: transparent`, `padding: 0`. The dropdown becomes a full-viewport overlay.
   - **`.quickSearch-backdrop`:** `position: absolute`, `inset: 0`, `background: rgba(0,0,0,0.4)`, `cursor: pointer`. Shown only when `.is-open` so it covers the page and blocks interaction.
   - **`.quickSearch-panel`:** `position: relative`, `z-index: 1`, `max-width: 28rem`, `max-height: 100vh`, `overflow-y: auto`, background/border/box-shadow, `padding: var(--space-4)`. When open, `display: flex`; content (form + results) goes here. **Mobile (max-width: 800px):** `max-width: 100%` so the panel is full width.

3. **Search SCSS** (`_search.scss`):  
   - `.dropdown--quickSearch .quickSearch-panel .container` — `max-width: none`, `width: 100%` so the panel content uses full width.  
   - `.dropdown--quickSearch .quickSearchResults .productGrid` — single column on mobile (`grid-template-columns: 1fr`), `gap: var(--space-2)` on mobile and `var(--space-3)` from 541px up.  
   - Compact card styles and tile sizing for quick-search cards are in §18.2 (product tile images); do not duplicate figure padding here.

**Rule:** Backdrop must not have `data-prevent-quick-search-close`; only the panel (and its contents) should have it so closing works when clicking the dimmed area.

### 18.4 Product modifier listings (option list with images)

**Problem:** On the product page, product modifier option lists (e.g. “Approved Selection” with radio + image + label) overflowed or misaligned on narrow viewports: images and text were cramped, labels truncated, and options didn’t wrap or stack cleanly.

**Fix** — in **`assets/scss/rebuild/components/_product-view.scss`**:

1. **`.productOptions-list`** — `display: flex`, **`flex-direction: column`** (not wrap), `gap: var(--space-2)` so options are always a vertical list at every breakpoint (same easy-to-read list as mobile, at desktop scale).
2. **`.productOptions-list-item`** — `min-width: 0`; keep `display: flex`, `align-items: center`, `gap: var(--space-2)`.
3. **`.productOptions-list-item-figure`** — `flex-shrink: 0`, `width: 2.5rem`, `margin: 0` so the option image has a fixed small width.
4. **`.productOptions-list-item-image`** — `display: block`, `max-width: 100%`, `height: auto`, `object-fit: contain` so the image fits inside the figure.
5. **`.productOptions-list-item-content`** — `flex: 1 1 0%`, `min-width: 0`, `overflow-wrap: break-word`, `display: flex`, `align-items: center`, `gap: var(--space-2)`. Inner **`.form-label`** — `min-width: 0`, `flex: 1 1 auto` so the label text wraps if needed.

**Rule:** Use a single-column list (`flex-direction: column`) so modifiers read the same on mobile, tablet, and desktop; constrain the figure so the image doesn’t dominate the row.

---

## 19. Quick reference: one new component

1. Add SCSS in `rebuild/components/_my-component.scss` (or in `custom/` if site-specific).
2. Use only tokens; follow breakpoints in §13.
3. In `_rebuild.scss`, add `@import "components/my-component";` in the components section (if rebuild), or in `_custom.scss` (if custom).
4. In templates, use the class names you defined (e.g. `.my-component`).

---

## 20. Performance (PageSpeed) — last pass

A final pass on PageSpeed Insights: what the theme can improve and what remains platform/third-party.

### 20.1 Header logo: no hardcoded dimensions

- PageSpeed may flag “Image elements do not have explicit width and height” for the header logo. We **intentionally do not** add `width`/`height` to the logo `<img>` in **`store-logo.html`**. Theme Editor / Page Builder expose options that affect logo **position and size** (e.g. logo size setting, layout). Hardcoding dimensions would override or conflict with those choices and reduce store flexibility. The small performance gain from satisfying that audit is not worth losing Page Builder capability; the trade-off is documented here so it’s an explicit decision, not an oversight.

### 20.2 What the theme cannot control (or only partly)

- **Render-blocking requests** — BigCommerce marketing scripts, jQuery (Google CDN), GA, microapps, etc. are injected by the platform or apps. The theme does not load these; deferring or inlining them would require platform/app changes.
- **Preconnect hints** — `{{{ resourceHints }}}` in `base.html` is populated by BigCommerce and can produce more than four preconnect/dns-prefetch links. The theme cannot reduce or edit these without overriding the platform head output.
- **Cache TTLs** — Short cache lifetimes (e.g. analytics, third-party scripts) are set by those origins; the theme cannot change them.
- **Unused CSS / JS** — The main theme CSS and `theme-bundle.main.js` are built by the platform. Unused CSS/JS would require build-time splitting or pruning (e.g. critical CSS, code-splitting), which is outside a typical theme-only change. Third-party scripts (GTM, Affiliatly, POWr, etc.) are outside theme control.
- **Long main-thread tasks** — Reported long tasks are from Google Tag Manager and other third-party scripts; the theme cannot shorten them.

### 20.3 Optional future improvements

- **LCP preload** — If the LCP element is the hero carousel image, a `<link rel="preload" as="image" href="...">` for the first slide could help. That would require the first slide URL to be available when the layout head is rendered (e.g. via a Stencil block or inject); not all page types have carousel in context at head render time.
- **Logo dimensions** — We do not add explicit width/height so Page Builder logo options remain in control; no follow-up needed unless the platform exposes dimension values we can bind to without overriding store choices.

---

## Related documentation

- **DESIGNER-GUIDE.md** (this repo) — For designers: how to impact styling, extend the theme, tokens and breakpoints, what to avoid.
- **BC-Customization-Guide (external compendium):** **04-THEME-CSS-REBUILD.md** for the full rebuild blueprint (SCSS pipeline, BigCommerce CSS contracts, checkout styles, node-sass gotchas). **05-CUSTOMIZATION-COOKBOOK.md** for customization recipes and theme optimization.
