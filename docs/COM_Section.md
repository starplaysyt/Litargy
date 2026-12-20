# COM_Section

## 1. Purpose & Responsibility (Single Responsibility)

`Section` composes a structured surface container with an optional uppercase `HeaderLabel` title, dimmed `Paragraph`
description, right-aligned `actions` slot, and optional `collapsible` chevron toggle.
It delegates surface rendering to `Panel`, layout to `Stack`, typography to `HeaderLabel` / `Paragraph`, and toggle
action to `Button`.

## 2. Decomposition Map

- **`Section` (`Section.tsx` + `Section.module.css`)** — Coordinates optional header row and collapse state
  (`defaultCollapsed`).
- **`Panel` (`COM_Panel`)** — Surface background, border, radius, shadow, and `.variant-*` cascade.
- **`Stack` (`COM_Stack`)** — Vertical section rhythm and horizontal header alignment.
- **`HeaderLabel` / `Paragraph` (`COM_HeaderLabel`, `COM_Paragraph`)** — Title and description rendering.
- **`Button` (`COM_Button`)** — Ghost `size="1"` `chevron-down` collapse trigger.

## 3. Props & Types (`ComponentProps`)

```ts
export type SectionProps = {
  children: ReactNode;
  title?: string;
  description?: string;
  actions?: ReactNode;
  collapsible?: boolean;            // default false
  defaultCollapsed?: boolean;     // default false
  surface?: ContainerSurface;       // "1" | "2" | "3" (default "1")
  appearance?: ContainerAppearance; // "solid" | "soft" | "ghost" (default "solid")
  padding?: SpaceToken;             // "0".."6" (default "4")
  gap?: SpaceToken;                 // "0".."6" (default "3")
  radius?: RadiusToken;             // "0".."3" (default "1")
  bordered?: boolean;               // default true
  shadow?: ContainerShadow;         // "none" | "1" | "2" (default "none")
  variant?: Variant;                // default "inherit"
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/Section/Section.module.css`
- **Inherited styling:** Delegates surface/typography/button styling to `Panel`, `HeaderLabel`, `Paragraph`, and
  `Button`.

## 5. Compatibility Matrix

| Context                  | Behavior                                                                                                           | Notes                                                         |
|:-------------------------|:-------------------------------------------------------------------------------------------------------------------|:--------------------------------------------------------------|
| Variant-colored sections | Passing `variant="danger"` tints the `Panel` border/soft fill and cascades into `HeaderLabel` and action children. | Supports `collapsible` sections with smooth chevron rotation. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { Section, Button } from "litargy";

<Section
  title="Deployment Settings"
  description="Configure environment variables and runtime limits."
  collapsible
  actions={<Button text="Reset" size="1" kind="ghost" />}
>
  {content}
</Section>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Panel`, `Stack`, `HeaderLabel`, `Paragraph`, `Button`, `src/types/layout.ts`,
  `src/types/variant.ts`, `dist/style.css`.
