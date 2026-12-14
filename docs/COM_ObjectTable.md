# COM_ObjectTable (`ObjectTable`, `ObjectTableHeader`, `ObjectTableBody`, `ObjectTableFooter`, Presets)

## 1. Purpose & Responsibility (Single Responsibility)
`ObjectTable<T>` is a generic data table system supporting asynchronous skip-based server pagination (`onFetchPage`), optional client-side data slicing, field-ordered column captions (`captions`) and sizing directives (`columnsMode`: `"default" | "doubled" | "fill" | "hidden"`), row selection (`"disabled" | "single" | "multiple"`), and double-click-safe row interaction delegates.
- **`ObjectTable<T>`**: Owns generic state (`page`, `pageSize`, `search`, `selectedIds`, `loading`, `error`), `onFetchPage` skip-based async orchestration with request deduplication, selection/click/double-click delegates, and `ObjectTableContext<T>`.
- **`ObjectTableHeader`**: Optional system bar (`"summary" | "search" | "compact"`) showing total/selected counts, clear button, live search input, and custom `actions`.
- **`ObjectTableBody`**: Required tabular grid with sticky column headers, selection checkboxes, `1fr`/`2fr`/`4fr` (`fill`) responsive columns with automatic horizontal scroll, loading spinner, empty state, and error retry state.
- **`ObjectTableFooter`**: Optional footer (`"pagination" | "simple" | "status"`) synchronized with `ObjectTableContext`.
- **Predefined Presets**: `PaginatedTable<T>`, `SearchableTable<T>`, `SimpleListTable<T>`.

## 2. Decomposition Map
- **`types.ts`** — Generic props, column modes, async `ObjectTablePageRequest` / `ObjectTablePageResult<T>`, header/footer variants.
- **`ObjectTableContext.ts`** — Context and `useObjectTableContext<T>()`.
- **`ObjectTable.tsx` + `ObjectTable.module.css`** — Generic state controller and outer themed frame.
- **`ObjectTableHeader.tsx` + `ObjectTableHeader.module.css`** — `"summary" | "search" | "compact"` header presets.
- **`ObjectTableBody.tsx` + `ObjectTableBody.module.css`** — Sticky header row, data rows, checkboxes, horizontal/vertical scroll, async states.
- **`ObjectTableFooter.tsx` + `ObjectTableFooter.module.css`** — `"pagination" | "simple" | "status"` footer controls.
- **`ObjectTablePresets.tsx`** — `PaginatedTable`, `SearchableTable`, `SimpleListTable`.

## 3. Props & Types (`ComponentProps`)
```ts
export type ObjectTableSelectionMode = "disabled" | "single" | "multiple";
export type ObjectTableColumnMode = "default" | "doubled" | "fill" | "hidden";

export type ObjectTablePageRequest = {
  page: number;
  pageSize: number;
  skip: number;
  search: string;
};

export type ObjectTablePageResult<T> = {
  items: T[];
  total: number;
};
```
- `elementIdentifier`: field name uniquely identifying each row (default `"id"`).
- `columnsMode`: ordered array matching object fields (`"default"` -> `1fr`, `"doubled"` -> `2fr`, `"fill"` -> `4fr`, `"hidden"` -> omitted).
- `captions`: ordered column header labels matching object fields.
- `fields` & `renderCell`: optional explicit field order (useful when `data` starts empty/loading) and per-field custom cell renderers (e.g. `<Badge>`).
- **Delegates:**
  - `onSelectionChanged(id | null)`: fires in `"single"` mode.
  - `onSelectionChangedRange(ids)`: fires in `"multiple"` mode.
  - `onElementClick(id)`: fires on row click in `"disabled"` mode.
  - `onElementDoubleClick(id)`: fires on double-click in any mode; defers row single-click by `220ms` when provided so double-click never toggles selection unintentionally.

## 4. Visual & Styling Contract
- Consumes `--comp-surface`, `--comp-surface-2`, `--comp-surface-elevated`, `--comp-surface-hover`, `--comp-surface-text`, `--comp-text-muted`, `--comp-text-dim`, `--comp-divider`, `--comp-border`, `--comp-border-focus`, `--comp-selection-bg`, `--comp-selection-text`, `--comp-soft`, `--comp-glow`.

## 5. Compatibility Matrix
| Mode | Behavior | Notes |
| :--- | :--- | :--- |
| Server pagination (`onFetchPage`) | Passes `{ page, pageSize, skip, search }`, discards stale responses, shows spinner overlay & retry on error. | Keeps header/footer synchronized via `total`. |
| Narrow viewport / many columns | Activates horizontal scroll while keeping `fill` columns at `4fr` and sticky vertical headers. | Column headers stay locked to body columns. |
| Inside non-scrolling `AppShell` | `flex: 1; min-height: 0` fills available parent height and scrolls rows internally. | Ideal inside `scrollMode="none"` pages. |

## 6. Usage Examples & Interaction Capabilities
```tsx
import {
  ObjectTable,
  ObjectTableBody,
  ObjectTableFooter,
  ObjectTableHeader
} from "litargy";

<ObjectTable
  onFetchPage={async ({ pageSize, skip }) => api.getUsers({ skip, take: pageSize })}
  fields={["id", "fullName", "email", "role"]}
  captions={["ID", "Full Name", "Email", "Role"]}
  columnsMode={["default", "doubled", "fill", "default"]}
  selectionMode="multiple"
  variant="primary"
>
  <ObjectTableHeader variant="summary" title="Users" />
  <ObjectTableBody />
  <ObjectTableFooter variant="pagination" />
</ObjectTable>
```

## 7. Dependencies
- **External:** `react`, `clsx`.
- **Internal Litargy:** `Badge`, `Button`, `ComboBox`, `HeaderLabel`, `Icon`, `Paragraph`, `TextInput`, `Variant`.
