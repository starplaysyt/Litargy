# COM_FloatingList

## 1. Purpose & Responsibility (Single Responsibility)

`FloatingList` renders a floating option list UI driven by parent-provided `stage` (`"loading" | "error" | "success"`),
`values`, and `initialSelected`. It supports the original string values and identified
`{ id: string | number, label: string }` options.
It does **not** perform async data fetching, manage timeout timers, or control its own open/close lifecycle or portal
positioning (those belong to the parent controller such as `ComboBox` and `useFloating`).

## 2. Decomposition Map

- **`FloatingList` (`FloatingList.tsx` + `FloatingList.module.css`)** — Renders loading spinner, error alert, or
  selectable option buttons, keeping local `selected` state initialized from `initialSelected` and firing
  `onSelect(value)`.
- **`Icon` (`COM_Icon`)** — Renders error icon in `"error"` stage and checkmark icon on the selected item in `"success"`
  stage.
- **Parent Controller (`COM_ComboBox`, `SYS_Floating`)** — Drives `stage`, `values`, `initialSelected` snapshot, and
  portal placement.

## 3. Props & Types (`ComponentProps`)

```ts
export type FloatingListStage = "loading" | "error" | "success";

export type FloatingListProps = {
  stage: FloatingListStage;
  values: string | string[];
  initialSelected?: string;
  onSelect?: (value: string) => void;
  variant?: Variant;
  className?: string;
};
```

- `stage` (required): Controls which view is displayed (`"loading"`, `"error"`, `"success"`).
- `values` (required): String error message when `stage === "error"`, or `string[]` options when `stage === "success"`.
  If `stage === "success"` and `values` is empty (`[]`), renders `null`.
- `initialSelected` (optional): Initial selected value captured on mount/open. `FloatingList` tracks subsequent
  selection internally without resetting when parent updates its own input value, preventing flicker/re-initialization
  loops.
- `onSelect` (optional): Delegate called with the clicked option `string` after updating internal selection state.
- `variant` (optional, default `"inherit"`): Color variant applied as `.variant-${variant}` when not `"inherit"`.
- `className` (optional): Extra class name for layout overrides.

For identified options use `itemType="option"`, `values: FloatingListOption[] | string`,
`initialSelected?: string | number`, and `onSelect?: (option: FloatingListOption) => void`. IDs must be unique and are
compared by both type and value; duplicate labels are permitted. The original string API is unchanged. `emptyText`
optionally renders a message for an empty successful list; when omitted, an empty list still renders nothing. Passing
`selected` controls the highlighted value; explicitly passing `undefined` clears it. Without that prop, selection
remains internally managed. Filtering remains the responsibility of the parent.

## 4. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/FloatingList/FloatingList.module.css`
- **Variant variables consumed (`variants.css`):**
    - Container: `--comp-surface-2`, `--comp-border`
    - Items: `--comp-surface-text`, `--comp-soft`, `--comp-border`, `--comp-glow`, `--comp-border-hover`, `--comp-text`
    - Loading spinner: `--comp-text`
    - Error box: `.variant-danger` (`--comp-soft`, `--comp-text`)
- **Theme classes & tokens consumed (`theme.css`, `typography.css`):**
    - `.spinner-size-2`, `.font-base`, `.font-small`
    - `--space-1`, `--space-2`, `--space-3`, `--gap-1`, `--gap-2`
    - `--corner-radius-2`, `--corner-radius-3`, `--corner-radius-full`, `--border-width-2`, `--shadow-2`,
      `--transition-fast`, `--transition-normal`

## 5. Compatibility Matrix

| Context                                    | Behavior                                                                                   | Notes                                                                               |
|:-------------------------------------------|:-------------------------------------------------------------------------------------------|:------------------------------------------------------------------------------------|
| Portaled inside `ComboBox` (`useFloating`) | Receives inherited `.variant-*` class on portal wrapper and fills `ComboBox` anchor width. | Selection updates `FloatingList`, calls `onSelect`, and `ComboBox` closes the list. |
| Standalone inside `Panel` / `Modal`        | Renders inline `role="listbox"` container with `max-height` scroll.                        | Supports interactive selection independently of `ComboBox`.                         |

## 6. Usage Examples & Interaction Capabilities

```tsx
import { FloatingList } from "litargy";

<FloatingList
  stage="success"
  values={["Option A", "Option B", "Option C"]}
  initialSelected="Option B"
  variant="info"
  onSelect={(val) => setPicked(val)}
/>
```

## 7. Dependencies

- **External:** `react`, `clsx`.
- **Internal Litargy:** `Icon` (`COM_Icon`), `Variant` (`src/types/variant.ts`), `styles/theme.css`,
  `styles/variants.css`, `styles/typography.css`, `dist/style.css`.
