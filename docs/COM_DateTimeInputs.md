# COM_DateTimeInputs (`DateInput`, `TimeInput`, `DateTimeInput`)

## 1. Purpose & Responsibility (Single Responsibility)

`DateInput`, `TimeInput`, and `DateTimeInput` pair a standard Litargy text input field with an attached right-side
trigger button opening a portaled `DateCalendar` and/or `TimeSelector` popup via `useFloating`.
All ISO string parsing, formatting, comparisons, and `[min, max]` clamping are delegated to
`/home/user/litargy/src/utils/dateTimeCodec.ts` (`useDateTimeCodec`).

## 2. Decomposition Map

- **`utils/dateTimeCodec.ts`** — Pure ISO 8601 conversions (`YYYY-MM-DD`, `HH:mm[:ss]`, `YYYY-MM-DDTHH:mm[:ss]`),
  validators, comparisons, and clamping.
- **`Input/pickerField.module.css`** — Shared `.wrapper`, `.field`, `.input`, `.selectOnly`, `.readOnly`, `.disabled`
  shell.
- **`DateInput` (`DateInput.tsx`)** — Input + calendar button + `DateCalendar` portal (`minDate`, `maxDate`).
- **`TimeInput` (`TimeInput.tsx`)** — Input + clock button + `TimeSelector` portal (`minTime`, `maxTime`, `showSeconds`,
  `minuteStep`).
- **`DateTimeInput` (`DateTimeInput.tsx` + `DateTimeInput.module.css`)** — Input + calendar button + combined
  `DateCalendar` + `TimeSelector` portal (`minDateTime`, `maxDateTime`, `showSeconds`, `minuteStep`).

## 3. Props & Types (`ComponentProps`)

```ts
export type DateInputProps = {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  minDate?: string;
  maxDate?: string;
  isInputAllowed?: boolean;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  codec?: Partial<DateTimeCodec>;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};

export type TimeInputProps = {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  minTime?: string;
  maxTime?: string;
  showSeconds?: boolean;
  minuteStep?: number;
  isInputAllowed?: boolean;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  codec?: Partial<DateTimeCodec>;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};

export type DateTimeInputProps = {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  minDateTime?: string;
  maxDateTime?: string;
  showSeconds?: boolean;
  minuteStep?: number;
  isInputAllowed?: boolean;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  codec?: Partial<DateTimeCodec>;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};
```

## 4. Visual & Styling Contract

- Reuses `input-control` (`3.6rem` height) from `theme.css` and `--comp-*` variables via `pickerField.module.css`.
- Popups portal to `document.body` through `useFloating` (`matchAnchorWidth: false`), inheriting `.variant-*` and
  lifting above `Modal` (`[aria-modal="true"]`) automatically.

## 5. Compatibility Matrix

| Context                   | Behavior                                                                                                                                                                             | Notes                                                                               |
|:--------------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------------------|
| Manual typing + `onLeave` | Live `onChange` when valid and in range; blurs normalize/clamp into `[min, max]` or revert invalid text.                                                                             | `isInputAllowed={false}` enables click-to-open picker-only mode.                    |
| Auto-close                | `DateInput` closes on day click; `TimeInput` closes after all visible time columns are picked; `DateTimeInput` closes after both date & time are picked in the current open session. | Outside click and `Escape` always close without discarding already-committed picks. |
| Inside `InputLabel`       | Inherits `.variant-danger` border/glow on validation errors.                                                                                                                         | Consistent with `TextInput`, `NumberInput`, `FormatInput`, `ComboBox`.              |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { DateInput, DateTimeInput, InputLabel, TimeInput } from "litargy";

<InputLabel label="Schedule">
  <DateTimeInput
    minDateTime="2026-12-10T09:30"
    maxDateTime="2026-12-20T18:15"
    onChange={(val) => console.log(val)}
  />
</InputLabel>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Button`, `DateCalendar`, `TimeSelector`, `useFloating`, `utils/dateTimeCodec`, `Variant`.
