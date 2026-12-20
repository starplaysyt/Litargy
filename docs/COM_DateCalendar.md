# COM_DateCalendar

## 1. Purpose & Responsibility (Single Responsibility)

`DateCalendar` is a standalone interactive 3-view calendar component (`days`, `months`, `years`) accepting ISO date
strings (`YYYY-MM-DD`) and enforcing optional `minDate` / `maxDate` bounds across every navigation level.
It does **not** manage input boxes or portal positioning; string-to-parts conversion is isolated in
`utils/dateTimeCodec.ts` and popover management belongs to parent pickers (`DateInput`, `DateTimeInput`).

## 2. Decomposition Map

- **`dateTimeCodec.ts`** — Pure ISO parsing, formatting, calendar day math, and `[min, max]` range/clamp helpers
  (`parseDate`, `formatDate`, `isDateInRange`, `isMonthInRange`, `isYearInRange`, `useDateTimeCodec`).
- **`DateCalendar` (`DateCalendar.tsx` + `DateCalendar.module.css`)** — View state (`days` | `months` | `years`),
  prev/next month/year/decade stepping, header view-switcher, disabled out-of-range states, and `"Today"` shortcut.

## 3. Props & Types (`ComponentProps`)

```ts
export type DateCalendarView = "days" | "months" | "years";

export type DateCalendarProps = {
  value?: string | null;
  minDate?: string;
  maxDate?: string;
  variant?: Variant;
  embedded?: boolean;
  codec?: Partial<DateTimeCodec>;
  onSelect?: (isoDate: string) => void;
  className?: string;
};
```

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/DateCalendar/DateCalendar.module.css`.
- **Tokens consumed:** `--comp-surface-elevated`, `--comp-surface-hover`, `--comp-surface-text`, `--comp-text`,
  `--comp-text-muted`, `--comp-text-dim`, `--comp-selection-bg`, `--comp-selection-bg-hover`, `--comp-selection-text`,
  `--comp-border`, `--comp-border-focus`, `--comp-disabled-text`, `--opacity-disabled`, `--size-calendar-width`,
  `--size-calendar-cell`, `--size-picker-header`, `--size-picker-subhead`, `--size-picker-body-height`.
- **Controls:** Prev/next month/year buttons use `Button` `kind="default"` (`variant="secondary"`), while selected
  day/month/year cells render in primary selection colors (`--comp-selection-bg` / `--comp-selection-text`). All 3 views
  share `--size-picker-body-height` so height stays locked across view switches and aligns with `TimeSelector`.

## 5. Compatibility Matrix

| Context                                    | Behavior                                                          | Notes                                            |
|:-------------------------------------------|:------------------------------------------------------------------|:-------------------------------------------------|
| No bounds                                  | Full calendar navigation.                                         | Opens on `value` or today.                       |
| `minDate` only / `maxDate` only / both     | Disables out-of-range days, months, years, and prev/next buttons. | Initial month clamps into `[minDate, maxDate]`.  |
| Inside `DateTimeInput` (`embedded={true}`) | Drops outer border/shadow so parent popup wraps cleanly.          | Shares container seamlessly with `TimeSelector`. |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { DateCalendar } from "litargy";

<DateCalendar
  value="2026-12-10"
  minDate="2026-12-01"
  maxDate="2027-03-31"
  onSelect={(isoDate) => console.log(isoDate)}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Button`, `utils/dateTimeCodec`, `Variant`.
