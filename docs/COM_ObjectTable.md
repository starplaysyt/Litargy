# COM_ObjectTable

## 1. Purpose & Responsibility

`ObjectTable<T>` composes a data provider, configured columns, row selection, paging and table slots. `ObjectTableBody`
renders rows and states, `ObjectTableCell` renders or edits one field, and the header and footer provide search and
pagination. `useTableDataProvider` manages loaded records, changes and persistence policies; the application provides
the actual data and saving delegates. The table does not make network requests itself.

## 2. Decomposition Map

- `useTableDataProvider.ts` — local, immediate and deferred data state; fetching, validation, pending fields,
  persistence and errors.
- `types.ts` — public column, provider, callback and change contracts.
- `ObjectTable.tsx` and `ObjectTableContext.ts` — pagination, selection and slot coordination.
- `ObjectTableCell.tsx` — field display or complete custom rendering through `onCellPaint`.
- `ObjectTableCellEditor.tsx` — built-in editor draft conversion, commit, cancellation and floating picker coordination.
- `TableInput.tsx` + `TableInput.module.css` — compact, width-constrained field and optional picker trigger for table
  cells.
- `ObjectTableBody.tsx` — grid, row interactions and loading/error states.
- `ObjectTableHeader.tsx` and `ObjectTableFooter.tsx` — optional header, search and pagination.
- `ObjectTablePresets.tsx` — `PaginatedTable`, `SearchableTable` and `SimpleListTable` use the same provider and column
  contracts.

## 3. Props & Types

The required `dataProvider` is returned by `useTableDataProvider<T>(options)` and belongs to the table owner. Use a
separate provider instance per table. The `columns` array uses `ObjectTableColumn<T>` entries:

```ts
{ key: "name", caption: "Name", mode: "doubled", isInput: true,
  headerContent: <Button size="1" text="Count" onClick={handleHeaderClick} /> }
```

`headerContent` accepts a React node rendered after the caption and aligned to the right; interactive content handles
its own actions. `caption` defaults to the key; `mode` defaults to `default`, and supports `default`, `doubled`, `fill`,
`hidden`; `isInput` defaults to false. `editor` selects `text`, `number`, `date`, or `comboBox`; omitting it preserves
the original text editor and its `formatInput` / `parseInput` support. Editor parameters mirror the relevant Litargy
input. `comboBox.onGetData(record)` returns identified `{ id, label }` options. This table-cell editor is a separate inline picker
that renders `FloatingList` directly; it is not the public generic `ComboBox<TItem>` component. `editor.codec` provides
`toInput(value, record)` and `fromInput(value, record)` for translating field values. Column types are keyed to the
selected field; a codec is required when the editor value type and field type differ. Conversion errors are shown in the
cell and do not commit an edit.

Ctrl + wheel or a supported touchpad pinch over the table body scales the grid, including column headers and rows,
between 70% and 150%, anchored around the gesture's pointer position when scrolling allows. The outer container, table
header and footer do not scale. The scale starts at 100%, is local to each mounted body and is not persisted. Standard
wheel scrolling remains unchanged. The gesture is intercepted over the body instead of zooming the page.

The old `fields`, `captions`, `columnsMode`, `renderCell`, direct `data`, `onFetchPage`, `elementIdentifier`, and
`onElementDoubleClick` table props have been replaced. Move source settings into the provider, and column settings into
`columns`.

`onElementChanged(oldRecord, proposedRecord)` may return an accepted record or a promise of one; `undefined` rejects the
edit. Without a delegate the proposed record is accepted. The callback runs even when the input is unchanged, in which
case both arguments reference the same record. Treat arguments as immutable and return a new object to change fields. An
unchanged accepted record causes no persistence calls. Changed fields are compared with `Object.is`; changing the row
identifier is rejected.

`onCellPaint(record, column, helpers)` fully replaces default cell content. It is responsible for respecting
`column.isInput`; `helpers.onInputComplete(value)` submits an edit, `helpers.onInputClick(event)` stops click
propagation to row selection, and `helpers.disabled` / `helpers.error` expose state. The built-in renderer is used if
the callback is absent. The default editor starts when its cell is activated and stops click propagation. When selection
is enabled, a narrow area at the right edge instead toggles row selection. The active editor uses a rounded dark cell
background; its picker icon stays at the right edge of the editor and the ComboBox list can expand beyond the cell to
fit its labels. Default date and ComboBox columns have a wider minimum track so a date and picker can fit, with
horizontal scrolling on narrow tables. It has no input border or added text inset, and does not increase the row height.
It commits on leaving the editor; text and number also commit on Enter. Escape cancels editing, except that the first
Escape closes an open picker. Moving focus into a portaled list or calendar does not complete the edit, and selecting a
date does not commit until focus leaves. Clicking a non-editable cell toggles row selection, or invokes `onElementClick`
in `disabled` mode. Selection is also available via checkboxes. A custom renderer must use the supplied helper for its
input click and implement its own editing interactions.

`selectionMode` remains `disabled`, `single`, or `multiple`; `onSelectionChanged` and `onSelectionChangedRange` still
report selection changes. `onElementClick(id)` runs only in `disabled` mode. Selection, page and page size retain their
controlled and uncontrolled props.

### Provider modes

`useTableDataProvider` accepts `mode`, optional `elementIdentifier` (default `id`), `data`, `onFetchPage`,
`onSaveChange`, and `onSaveChanges`. Use a stable data array; replacing its reference in local mode replaces the
provider's records. IDs must be unique nonempty strings or finite numbers; the identifier must not change during
editing. For server data uniqueness is checked on each returned page; the source must ensure uniqueness across pages.

- `local`: `data` supplies records and edits are applied in memory. Local search and pagination operate on those
  records. A new data array replaces edits.
- `immediate`: `onFetchPage({ page, pageSize, skip, search })` supplies `{ items, total }`. Each changed field is sent
  separately to `onSaveChange({ recordId, field, value })`. Success updates that field; rejection leaves its previous
  value and records a field error. A row is locked during validation and its saves.
- `deferred`: the same page fetcher is used. Changes are accumulated by record ID and field; the latest value for each
  pair replaces earlier values and overlays later page loads. `provider.save()` passes the full pending array once to
  `onSaveChanges`. The callback returns an array of `{ recordId, field, error? }` results; a missing result is an error.
  Successful changes are cleared, failures remain pending with their errors. A rejected batch leaves all changes
  pending. The current page is fetched again after a returned result; editing and the table's search and pagination
  controls are blocked until that refresh finishes. The button should be disabled while `lockedIds` is nonempty.

The provider exposes `rows`, `total`, `loading`, `saving`, `error`, `fieldErrors`, `pendingChanges`, `lockedIds`,
`load`, `change`, and `save`. Loading ignores stale responses. Errors are also visible in table cells or the table
state. For reliable identity and lifecycle, keep provider mode and identifier stable for an instance; remount its owner
to switch them. Application-owned callbacks should persist across renders. Neither provider nor table automatically
persists local data outside React.

## 4. Visual & Styling Contract

`ObjectTable.module.css`, `ObjectTableBody.module.css`, `ObjectTableCell.module.css`, and `TableInput.module.css` use
theme geometry and `--comp-*` colors. Editable values use transparent text triggers, and `TableInput` constrains the
field and optional button to the cell width. Custom cell components control their own visual presentation.

## 5. Compatibility Matrix

| Context                    | Contract                                                                                                           |
|:---------------------------|:-------------------------------------------------------------------------------------------------------------------|
| Modal / Panel / SplitPanel | Table flexes within a sized parent and scrolls its body; standard input uses inherited variants.                   |
| InputLabel / ToolBar       | Cell content may include compatible controls; custom controls must stop click propagation from input interactions. |
| Server paging              | Fetch requests include skip, page, pageSize and search; pending deferred changes remain keyed across pages.        |
| Narrow viewport            | Header and cells share grid tracks, with horizontal scrolling.                                                     |

## 6. Usage Examples & Interaction Capabilities

```tsx
const provider = useTableDataProvider<User>({ mode: "local", data: users, elementIdentifier: "id" });
const columns: ObjectTableColumn<User>[] = [
  { key: "id", caption: "ID" },
  { key: "name", caption: "Name", isInput: true }
];

<ObjectTable dataProvider={provider} columns={columns}
  onElementChanged={(oldRecord, proposedRecord) => proposedRecord.name ? proposedRecord : undefined}>
  <ObjectTableHeader variant="search" title="Users" />
  <ObjectTableBody />
  <ObjectTableFooter />
</ObjectTable>
```

For typed editors, for example:

```tsx
const columns: ObjectTableColumn<User>[] = [
  { key: "birthDate", isInput: true, editor: { type: "date", minDate: "1900-01-01" } },
  { key: "roleId", isInput: true, editor: {
    type: "comboBox",
    onGetData: async (record) => loadRoles(record)
  } }
];
```

The `roleId` field here has type `string | number | undefined`; narrower field types require a codec. IDs without a
loaded label are shown as IDs. Typing in a ComboBox editor loads and filters options by case-insensitive label prefix.
On leaving, a unique exact case-insensitive label match is converted to its ID; ambiguous labels, failed requests and
unfinished requests retain free text. The field codec receives this resolved value. For deferred persistence the owner
invokes `provider.save()` and can render `pendingChanges`, `saving` and `fieldErrors`. See the `/tables` demo for all
modes and a custom renderer.

## 7. Dependencies

React, `clsx`, internal `Button`, `CheckBox`, `Icon`, `Paragraph`, `DateCalendar`, `FloatingList`, `useFloating`,
`Badge`, `ComboBox` (footer), date codecs, layout/theme/variant layers, and the owner-provided data delegates.
