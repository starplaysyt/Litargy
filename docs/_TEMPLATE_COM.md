# COM_<ComponentName>

## 1. Purpose & Responsibility (Single Responsibility)

Single responsibility of this component and what it explicitly does NOT own.

## 2. Decomposition Map

Parent containers, sibling primitives, and child subcomponents with clear responsibility split.

## 3. Props & Types (`ComponentProps`)

```ts
export type <ComponentName>Props = {
  // props
};
```

Describe defaults (including `variant = "inherit"`), optional vs required props, and prop forwarding rules.

## 4. Visual & Styling Contract

- CSS Module path (`*.module.css`)
- `--comp-*` variant variables consumed (never raw `--color-*` theme tokens)
- Non-color theme tokens consumed (radii, borders, spacing, gap, sizes, typography, shadows, motion, z-index)

## 5. Compatibility Matrix

Behavior and visual alignment across containers (e.g., `Modal`, `TaskBarContainer`, `Panel`, inline layouts).

## 6. Usage Examples & Interaction Capabilities

Practical TSX usage examples, keyboard/pointer interactions, and state/event capabilities.

## 7. Dependencies

External packages, internal Litargy types/utilities/components, and required global style layers.
