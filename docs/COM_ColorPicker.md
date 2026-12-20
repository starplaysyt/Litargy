# COM_ColorPicker

## 1. Purpose & Responsibility (Single Responsibility)

`ColorPicker` composes a 2D color plane (`ColorArea`), format-dependent channel sliders (`ColorSlider`), a format
selector (`SegmentedControl`), and manual numeric/hex inputs (`ColorInputs`) under a unified normalized HEX (`#RRGGBB` /
`#RRGGBBAA`) value contract. Each decomposed subcomponent keeps a single responsibility and can also be used standalone.

## 2. Decomposition Map

- **`colorCodec.ts`** (`/home/user/litargy/src/utils/colorCodec.ts`): Pure conversions (`hsvaToRgba`, `rgbaToHsva`,
  `rgbaToHsla`, `hslaToRgba`, `hsvaToHsla`, `hslaToHsva`, `rgbaToHex`, `hsvaToHex`), parsing (`parseHexColor`,
  `parseColorString`), and CSS string formatters (`formatRgbString`, `formatHslString`).
- **`ColorArea`** (`/home/user/litargy/src/components/ColorArea/`): Interactive 2D Saturation × Value (brightness) plane
  for the current hue.
- **`ColorSlider`** (`/home/user/litargy/src/components/ColorSlider/`): Reusable 1D horizontal channel slider supporting
  `hue`, `alpha` (with checkerboard), `red`, `green`, `blue`, `saturation`, `lightness`, and `custom` track gradients.
- **`ColorInputs`** (`/home/user/litargy/src/components/ColorInputs/`): Manual input panel rendering `FormatInput`
  (`HEX`) or `NumberInput` triplets (`RGB` 0–255, `HSL` 0–360 / 0–100%) plus optional `ALPHA (%)` (0–100).
- **`ColorPicker`** (`/home/user/litargy/src/components/ColorPicker/`): 2-column layout placing `ColorArea` +
  active-format sliders on the left, and live swatch preview + `SegmentedControl` (`HEX` | `RGB` | `HSL`) +
  `ColorInputs` on the right.

## 3. Props & Types (`ComponentProps`)

```ts
export type ColorFormat = "hex" | "rgb" | "hsl";

export type ColorPickerProps = {
  value?: string;
  defaultValue?: string; // default "#FACC14"
  format?: ColorFormat;
  defaultFormat?: ColorFormat; // default "hex"
  showAlpha?: boolean; // default false
  variant?: Variant; // default "inherit"
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (hex: string) => void;
  onFormatChange?: (format: ColorFormat) => void;
  className?: string;
};
```

- **Format-linked sliders**:
    - `hex` -> `Hue` (+ `Alpha` when `showAlpha`)
    - `rgb` -> `Red`, `Green`, `Blue` (+ `Alpha` when `showAlpha`)
    - `hsl` -> `Hue`, `Saturation`, `Lightness` (+ `Alpha` when `showAlpha`)
- **Output contract**: Always emits uppercase `#RRGGBB` when `showAlpha={false}` or `#RRGGBBAA` when `showAlpha={true}`;
  accepts hex, `rgb()`, `rgba()`, `hsl()`, and `hsla()` on `value`/`defaultValue`.
- Internal HSVA state preserves `hue` when saturation/brightness/lightness pass through black, white, or grays.

## 4. Visual & Styling Contract

- **CSS Modules**:
    - `/home/user/litargy/src/components/ColorPicker/ColorPicker.module.css`
    - `/home/user/litargy/src/components/ColorArea/ColorArea.module.css`
    - `/home/user/litargy/src/components/ColorSlider/ColorSlider.module.css`
    - `/home/user/litargy/src/components/ColorInputs/ColorInputs.module.css`
- **`--comp-*` tokens**: `--comp-surface`, `--comp-surface-2`, `--comp-surface-text`, `--comp-text-dim`,
  `--comp-text-muted`, `--comp-border`, `--comp-border-focus`, `--comp-divider`.
- **Theme tokens**: `--corner-radius-1..3`, `--corner-radius-pill`, `--corner-radius-full`, `--border-width-2`,
  `--space-1..3`, `--gap-half..4`, `--shadow-1`, `--shadow-focus`, `--opacity-disabled`, `--transition-fast`.
- Draggable thumbs exclude coordinate properties from transitions so pointer dragging has zero lag.

## 5. Compatibility Matrix

- **Inspectors / Sidebars / Modals**: Switches from 2-column grid to 1-column stack below `680px` viewport width.
- **Standalone toolbars**: Use `ColorSlider` or `ColorArea` independently via exported props.

## 6. Usage Examples & Interaction Capabilities

```tsx
<ColorPicker
  value={fillColor}
  showAlpha
  defaultFormat="hex"
  onChange={setFillColor}
/>
```

- **Pointer & Keyboard**: `ColorArea` and `ColorSlider` capture pointer drag (`setPointerCapture`) and support `Arrow`
  keys (`Shift` for 10× step; `Home`/`End` on `ColorSlider`).

## 7. Dependencies

- Internal: `ColorArea`, `ColorSlider`, `ColorInputs`, `SegmentedControl`, `FormatInput`, `NumberInput`, `InputLabel`,
  `colorCodec`, `Variant`.
- External: `react`, `clsx`.
