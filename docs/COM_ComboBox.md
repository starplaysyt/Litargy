# COM_ComboBox

## 1. Purpose & Responsibility (Single Responsibility)
`ComboBox` renders a text input paired with an attached ghost trigger `Button` that asynchronously loads options via `onGetData` when opened, handles the 20-second timeout and string/rejected error states, coordinates a portaled `FloatingList`, and manages `isInputAllowed`, `onChange`, and widget-level `onLeave`.
It does **not** render dropdown item markup directly (delegated to `FloatingList`) or field labels/validation errors (delegated to `InputLabel`).

## 2. Decomposition Map
- **`ComboBox` (`ComboBox.tsx` + `ComboBox.module.css`)** — Owns the `.input-control` field box, `<input>`, async `onGetData` lifecycle (`loading` / `error` / `success`, 20s timeout, stale-request cancellation, empty-array auto-close), `openSnapshot` (`initialSelected`), and `onChange`/`onLeave` coordination.
- **`Button` (`COM_Button`)** — Attached `kind="ghost"`, `size="1"`, `icon="chevron-down"` trigger on the right side of the field; responsible for toggling `FloatingList`.
- **`FloatingList` (`COM_FloatingList`)** — Portaled via `useFloating` (`SYS_Floating`); displays loading spinner, error message, or selectable items, notifying `ComboBox` via `onSelect`.

## 3. Props & Types (`ComponentProps`)
```ts
export type ComboBoxProps = {
  onGetData: () => Promise<string[] | string>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  isInputAllowed?: boolean;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  className?: string;
};
```
- `onGetData` (required): Async data loader invoked every time the dropdown opens.
  - Pending -> `FloatingList` `stage="loading"`.
  - Timeout (`20s`) -> `stage="error"`, `values="Request timed out (20s)"`.
  - Resolves `string` -> `stage="error"`, `values=<returned string>`.
  - Rejects -> `stage="error"`, `values=<error message>`.
  - Resolves `[]` -> closes `FloatingList` immediately.
  - Resolves non-empty `string[]` -> `stage="success"`, `values=<array>`.
- `value` / `defaultValue` (optional): Controlled or uncontrolled string value.
- `placeholder` (optional): Dim placeholder text.
- `isInputAllowed` (optional, default `true`): Enables freeform typing. When `false`, `<input>` is read-only with hidden text caret (`caret-color: transparent`, `user-select: none`, `cursor: pointer`) and clicking it also toggles `FloatingList`.
- `variant` (optional, default `"inherit"`): Color variant applied to the field and propagated across the portal to `FloatingList`.
- `disabled`, `readOnly` (optional): Disables typing and dropdown opening.
- `onChange` (optional): Called with updated string when typing or selecting an option from `FloatingList`.
- `onLeave` (optional): Called with current string when focus truly leaves both `ComboBox` and the portaled `FloatingList` (never fires when moving focus between the input, trigger button, and dropdown options).
- `className` (optional): Extra class name for layout overrides.

## 4. Visual & Styling Contract
- **CSS Module:** `litargy/src/components/ComboBox/ComboBox.module.css`
- **Variant variables consumed (`variants.css`):**
  - `--comp-surface-2`, `--comp-surface`, `--comp-surface-text`, `--comp-text-dim`
  - `--comp-border`, `--comp-border-hover`, `--comp-border-focus`, `--comp-glow`
  - `--comp-disabled-bg`, `--comp-disabled-border`, `--comp-disabled-text`
- **Theme classes & tokens consumed (`theme.css`):**
  - `.input-control` (`height: var(--size-input)` = `3.6rem`, `border-radius: var(--corner-radius-2)`, `border-width: var(--border-width-2)`)
  - `--space-1`, `--space-3`, `--font-base`, `--border-glow-width`, `--opacity-disabled`, `--transition-normal`

## 5. Compatibility Matrix
| Context | Behavior | Notes |
| :--- | :--- | :--- |
| Inside `InputLabel` | Visually identical in height (`3.6rem`) and styling to `TextInput`, `NumberInput`, and `FormatInput`. | Error state `.variant-danger` propagates across `useFloating` portal into `FloatingList` automatically. |
| Inside `Modal` / `overflow: hidden` containers | Uses `useFloating` React Portal to `document.body` (`--z-dropdown`). | Dropdown never clips inside scrollable or overflow-hidden parents. |
| Selection & Dismissal | Selecting an option updates `ComboBox`, closes `FloatingList`, and returns focus to `<input>`. | Clicking outside or pressing `Escape` dismisses `FloatingList`. |

## 6. Usage Examples & Interaction Capabilities
```tsx
import { ComboBox, InputLabel } from "litargy";

<InputLabel label="Region" tag="required" error={regionError}>
  <ComboBox
    value={region}
    isInputAllowed={false}
    placeholder="Select region"
    onGetData={async () => ["us-east-1", "eu-central-1", "ap-southeast-1"]}
    onChange={setRegion}
    onLeave={(val) => setRegionError(val ? undefined : "Region is required")}
  />
</InputLabel>
```

## 7. Dependencies
- **External:** `react`, `react-dom`, `clsx`.
- **Internal Litargy:** `Button` (`COM_Button`), `FloatingList` (`COM_FloatingList`), `useFloating` (`SYS_Floating`), `Variant` (`src/types/variant.ts`), `styles/theme.css`, `styles/variants.css`, `dist/style.css`.
