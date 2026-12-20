# COM_TimeSelector

## 1. Purpose & Responsibility (Single Responsibility)

`TimeSelector` renders compact scrollable `HH` | `MM` (| `SS`) columns styled to match Litargy `FloatingList`, accepting
ISO time strings (`HH:mm` or `HH:mm:ss`) and enforcing optional `minTime` / `maxTime` bounds.

## 2. Decomposition Map

- **`dateTimeCodec.ts`** — Pure ISO time parsing/formatting and range checks (`parseTime`, `formatTime`,
  `clampTimeParts`, `isHourInRange`, `isMinuteInRange`, `isSecondInRange`).
- **`TimeSelector` (`TimeSelector.tsx` + `TimeSelector.module.css`)** — Column lists, auto-scroll to active values,
  session completion tracking (`{ complete }`), and `"Now"` shortcut.

## 3. Props & Types (`ComponentProps`)

```ts
export type TimeSelectMeta = {
  complete: boolean;
};

export type TimeSelectorProps = {
  value?: string | null;
  minTime?: string;
  maxTime?: string;
  showSeconds?: boolean; // default false
  minuteStep?: number;   // default 1
  variant?: Variant;
  embedded?: boolean;
  codec?: Partial<DateTimeCodec>;
  onSelect?: (isoTime: string, meta: TimeSelectMeta) => void;
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/TimeSelector/TimeSelector.module.css`.
- **Tokens consumed:** `--comp-surface-elevated`, `--comp-surface-hover`, `--comp-surface-text`, `--comp-text`,
  `--comp-text-muted`, `--comp-selection-bg`, `--comp-selection-bg-hover`, `--comp-selection-text`, `--comp-border`,
  `--comp-border-hover`, `--comp-disabled-text`, `--opacity-disabled`, `--size-picker-header`, `--size-picker-subhead`,
  `--size-picker-body-height`, `--size-time-column-width`, `--size-time-option`.
- **Alignment:** Matches `DateCalendar` header height (`--size-picker-header`), body height
  (`--size-picker-body-height`), and footer height (`Now` / `Today`) pixel-for-pixel inside `DateTimeInput`. Selected
  values render in primary selection colors (`--comp-selection-bg` / `--comp-selection-text`).

## 5. Compatibility Matrix

| Context                                    | Behavior                                                                                                                                     | Notes                                              |
|:-------------------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------|:---------------------------------------------------|
| `TimeInput` popup                          | `meta.complete === true` once all visible columns (`HH`, `MM`, and `SS` if `showSeconds`) are clicked in the session, or `"Now"` is clicked. | Triggers automatic popup close.                    |
| `minTime` / `maxTime`                      | Disables invalid hours/minutes/seconds and clamps hour switches into the valid `[minTime, maxTime]` slice.                                   | Handles none, single, or both bounds.              |
| Inside `DateTimeInput` (`embedded={true}`) | Dynamically receives `minTime` / `maxTime` when on the boundary min/max date.                                                                | Prevents selecting invalid date-time combinations. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { TimeSelector } from "litargy";

<TimeSelector
  value="14:30"
  minTime="09:30"
  maxTime="18:15"
  onSelect={(isoTime, meta) => console.log(isoTime, meta.complete)}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Button`, `utils/dateTimeCodec`, `Variant`.
