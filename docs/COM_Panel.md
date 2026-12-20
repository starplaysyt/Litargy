# COM_Panel

## 1. Purpose & Responsibility (Single Responsibility)

`Panel` renders a themed visual surface container (`children: ReactNode`) with configurable background elevation
(`surface`), background/border mode (`appearance`), token padding, corner radius, shadow, overflow, hover highlight, and
`.variant-*` propagation.
It does **not** manage internal flex/grid child layout (delegate layout to `Stack` or `Grid`) or section header chrome
(delegate to `Section`).

## 2. Decomposition Map

- **`Panel` (`Panel.tsx` + `Panel.module.css`)** — Applies surface background, border, radius, padding, shadow,
  overflow, hoverable glow, and `.variant-${variant}` cascade.

## 3. Props & Types (`ComponentProps`)

```ts
export type PanelProps = {
  children: ReactNode;
  surface?: ContainerSurface;       // "1" | "2" | "3" (default "1")
  appearance?: ContainerAppearance; // "solid" | "soft" | "ghost" (default "solid")
  padding?: SpaceToken;             // "0".."6" (default "4")
  radius?: RadiusToken;             // "0".."3" (default "1")
  bordered?: boolean;               // default true
  shadow?: ContainerShadow;         // "none" | "1" | "2" (default "none")
  hoverable?: boolean;              // default false
  overflow?: ContainerOverflow;     // "visible" | "hidden" | "auto" (default "visible")
  variant?: Variant;                // default "inherit"
  as?: PanelTag;                    // "div" | "section" | "article" | "aside" (default "div")
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Panel/Panel.module.css`
- **Variant variables consumed (`variants.css`):** `--comp-surface`, `--comp-surface-2`, `--comp-surface-3`,
  `--comp-soft`, `--comp-border`, `--comp-border-hover`, `--comp-shadow-glow`
- **Theme tokens consumed (`theme.css`):** `--space-1..6`, `--corner-radius-1..3`, `--border-width-2`, `--shadow-1`,
  `--shadow-2`, `--transition-normal`

## 5. Compatibility Matrix

| Context                              | Behavior                                                                                                       | Notes                                                                                       |
|:-------------------------------------|:---------------------------------------------------------------------------------------------------------------|:--------------------------------------------------------------------------------------------|
| Wrapping form controls or `ComboBox` | Default `overflow="visible"` works cleanly, and `useFloating` portals bypass `overflow="hidden"` when enabled. | Variant cascades down to child `HeaderLabel`, `Paragraph`, `Badge`, `Button`, `InputLabel`. |
| Nested panels                        | Use `surface="1"` + `radius="1"` for outer panel and `surface="2"` + `radius="2"` for inner cards.             | Matches Litargy visual hierarchy.                                                           |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Panel, Stack, HeaderLabel, Paragraph } from "litargy";

<Panel surface="2" appearance="soft" variant="info" padding="3" radius="2">
  <Stack gap="1">
    <HeaderLabel size="md" bold uppercase>Info Card</HeaderLabel>
    <Paragraph size="small">Inherits info variant colors.</Paragraph>
  </Stack>
</Panel>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `src/types/layout.ts`, `src/types/variant.ts`, `styles/theme.css`, `styles/variants.css`,
  `dist/style.css`.
