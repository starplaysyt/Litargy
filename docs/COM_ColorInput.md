# COM_ColorInput

## 1. Purpose & Responsibility (Single Responsibility)

`ColorInput` provides a compact single-line color input field with a live checkerboard-backed color swatch thumbnail and
a floating `ColorPicker` popup portaled via `useFloating`. It manages text draft parsing, blur normalization, and popup
open/close lifecycle while delegating color editing UI to `ColorPicker`.

## 2. Decomposition Map

- **`ColorInput`** (`/home/user/litargy/src/components/ColorInput/ColorInput.tsx`): Trigger swatch button, text
  `<input>` (supporting HEX, `rgb()`, and `hsl()` entry), chevron `Button`, and `useFloating` portal host.
- **Shared field styles**: `/home/user/litargy/src/components/Input/pickerField.module.css` (shared with `DateInput`,
  `TimeInput`, `DateTimeInput`).
- **Popup content**: `ColorPicker`.

## 3. Props & Types (`ComponentProps`)

```ts
export type ColorInputProps = {
  value?: string;
  defaultValue?: string; // default ""
  placeholder?: string; // defaults to "#RRGGBB" or "#RRGGBBAA"
  showAlpha?: boolean; // default false
  defaultFormat?: ColorFormat; // default "hex"
  isInputAllowed?: boolean; // default true
  variant?: Variant; // default "inherit"
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};
```

- Supports controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) modes.
- Accepts manual entry in `#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`, `rgb()`, `rgba()`, `hsl()`, or `hsla()` and
  normalizes valid values to uppercase `#RRGGBB` (or `#RRGGBBAA` when `showAlpha={true}`) on blur (`onLeave`). Invalid
  drafts revert cleanly to the last valid color.
- When `isInputAllowed={false}`, typing is blocked and clicking the field opens the `ColorPicker` popup.

## 4. Visual & Styling Contract

- **CSS Modules**: `pickerField.module.css` + `/home/user/litargy/src/components/ColorInput/ColorInput.module.css`.
- **`--comp-*` tokens**: `--comp-surface`, `--comp-surface-2`, `--comp-surface-elevated`, `--comp-surface-text`,
  `--comp-text-dim`, `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`, `--comp-disabled-bg`,
  `--comp-disabled-border`, `--comp-disabled-text`.
- **Theme tokens**: `--size-input` (`input-control`), `--corner-radius-1`, `--corner-radius-2`, `--border-width-2`,
  `--space-1`, `--space-2`, `--gap-2`, `--shadow-2`.

## 5. Compatibility Matrix

- **`InputLabel`**: Integrates cleanly with `label`, `tag`, and `error` (inherits `.variant-danger`).
- **`Modal` / `Panel` / `ScrollableContainer`**: `useFloating` automatically elevates `z-index` inside
  `[aria-modal="true"]`, clamps popup width/height to viewport, and flips upward when space below is insufficient.

## 6. Usage Examples & Interaction Capabilities

```tsx
<InputLabel label="BRAND COLOR" tag="required">
  <ColorInput
    value={brandColor}
    showAlpha
    onChange={setBrandColor}
    onLeave={saveBrandColor}
  />
</InputLabel>
```

## 7. Dependencies

- Internal: `ColorPicker`, `Button`, `useFloating`, `pickerField.module.css`, `colorCodec`, `Variant`.
- External: `react`, `clsx`.
