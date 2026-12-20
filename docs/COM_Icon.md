# COM_Icon

## 1. Purpose & Responsibility (Single Responsibility)

`Icon` renders a monochrome vector icon using a CSS `mask-image` tinted by the active color variant (`--comp-text`) at
one of the preset theme icon sizes.
It does **not** manage icon storage or token-to-path mapping directly; token resolution and registration are isolated in
the icon registry module (`iconRegistry.ts`: `useIcon`, `useIconRegistry`).

## 2. Decomposition Map

- **`iconRegistry.ts` (`useIcon`, `useIconRegistry`)** — Owns the static startup dictionary mapping icon tokens to asset
  URLs (built-in SVG assets + app-registered `public/` paths + built-in fallback SVG). Not reactive at runtime; icons
  are registered at application startup.
- **`Icon` (`Icon.tsx` + `Icon.module.css`)** — Owns visual presentation only: resolves the URL via `useIcon(icon)`,
  applies CSS mask rules (`--icon-src`), preset size class (`size="1" | "2" | "3"`), and optional `.variant-*` class. No
  further UI subcomponent decomposition needed.

## 3. Props & Types (`ComponentProps`)

```ts
export type IconSize = "1" | "2" | "3";

export type IconToken =
  | "calendar"
  | "check"
  | "close"
  | "chevron-down"
  | "clock"
  | "info"
  | "warning"
  | "error"
  | "search"
  | "menu"
  | (string & {});

export type IconProps = {
  icon: IconToken;
  size?: IconSize;
  rotation?: number;
  variant?: Variant;
  className?: string;
};
```

- `icon` (required): Icon token resolved via `useIcon(icon)`. Unknown tokens fall back to Litargy's built-in fallback
  SVG.
- `size` (optional, default `"2"`): Preset size mapped to `--size-icon-1`, `--size-icon-2`, or `--size-icon-3`.
- `rotation` (optional): Rotation angle in degrees applied smoothly via `transform: rotate(${rotation}deg)` only on the
  icon element itself.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `className` (optional): Extra class name for layout alignment inside parent containers.

### Registry Helpers

- `useIconRegistry(key: IconToken, path: string): void` — Registers a new token or overrides a built-in Litargy icon
  path in the startup dictionary (typically called at app initialization, e.g., `demo/src/icons.ts` mapping tokens to
  `/icons/*.svg` in `public/`).
- `useIcon(token: IconToken): string` — Returns the registered URL string for `token`, or the built-in Litargy fallback
  icon URL if the token is missing.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Icon/Icon.module.css` (contains `.icon` mask and `--comp-text` fill only)
- **Variant variables consumed:**
    - `--comp-text` (`background-color: var(--comp-text)`)
- **Theme classes & tokens consumed (`theme.css`):**
    - `.icon-size-1` -> `--size-icon-1` (`1.4rem`)
    - `.icon-size-2` -> `--size-icon-2` (`1.6rem`)
    - `.icon-size-3` -> `--size-icon-3` (`2.0rem`)
- **Masking mechanism:** Source SVGs are white (`#ffffff`) on transparent backgrounds. `Icon` sets inline
  `--icon-src: url("...")` and applies `mask-image` / `-webkit-mask-image` (`no-repeat`, `center`, `contain`) so the
  element takes the exact color of `--comp-text`.

## 5. Compatibility Matrix

| Context                                                                       | Behavior                                                                                                                                | Notes                                                                                            |
|:------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------|
| `body.variant-secondary` (standalone)                                         | Inherits `--comp-text` (`#E8E8ED`).                                                                                                     | Aligns cleanly with surrounding `.font-base` text.                                               |
| Variant-tinted standalone (`primary`, `danger`, `warning`, `info`, `success`) | `--comp-text` resolves to the variant color (`--color-accent`, `--color-danger`, `--color-warning`, `--color-info`, `--color-success`). | Allows `Icon` to take variant color directly via `variant` prop.                                 |
| Inside Containers (`Panel`, `Modal`, `TaskBarContainer`)                      | Uses `flex-shrink: 0`, `display: inline-block`, and preset `rem` dimensions; inherits parent `--comp-*` when `variant="inherit"`.       | Overriding `variant` on `Icon` applies `.variant-${variant}` locally without affecting siblings. |
| Custom `public/` SVG icons                                                    | Registered via `useIconRegistry(token, "/icons/file.svg")` before app render.                                                           | White SVG shapes mask identically to built-in Litargy SVGs.                                      |

## 6. Usage Examples & Interaction Capabilities

```tsx
// Startup registration in consuming app (e.g. demo/src/icons.ts)
import { useIconRegistry } from "litargy";

useIconRegistry("star", "/icons/star.svg");
```

```tsx
// Component usage
import { Icon } from "litargy";

<Icon icon="check" />
<Icon icon="star" size="3" />
<Icon icon="warning" size="1" variant="warning" />
```

`Icon` is a non-interactive decorative/visual primitive (`aria-hidden="true"`). Interactive behavior (buttons, triggers,
tooltips) belongs to parent wrapper components.

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Variant` (`src/types/variant.ts`), `styles/variants.css` (`--comp-text`), `styles/theme.css`
  (`--size-icon-1..3`), `dist/style.css` (compiled CSS Module).
- **Built-in SVG assets:**
  `litargy/src/components/Icon/assets/{fallback,check,close,chevron-down,info,warning,error,search,menu}.svg`.
