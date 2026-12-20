# COM_ComboBox

## 1. Purpose & Responsibility

`ComboBox<TItem>` renders a text input and a portaled option list backed by Litargy's generic data providers. It
subscribes to provider snapshots, projects each `TItem` to display text, filters full-array results, forwards string
searches to paged providers, assigns indices to the currently visible options, and reports both the selected index and
the original item. Input values are always strings; the component does not replace them with IDs or other item fields.

`FloatingList` owns the option markup, and `useFloating` owns viewport positioning, portal rendering, dismissal and
available-height measurement. `useComboBoxData` coordinates provider loading, filtering and visible indices. The list
has a bounded scroll viewport; paged providers load the next page near the bottom.

## 2. Decomposition Map

- **`ComboBox.tsx`** — Generic public component, text value, selected index, input behavior, callbacks and portal setup.
- **`useComboBoxData.ts`** — Provider subscription, full-array loading, string-query page loading, filtering and visible
  index assignment.
- **`FloatingList` (`COM_FloatingList`)** — Renders loading/error/success states and selectable `{id, label}` entries.
  ComboBox uses the visible index as the list ID while retaining each original `TItem` in its data hook.
- **`useFloating` (`SYS_Floating`)** — Positions the portal and constrains the list to the available viewport height.
- **`Button` (`COM_Button`)** — Attached ghost chevron trigger.

## 3. Props & Types

```ts
export type ComboBoxDataProvider<TItem> =
  | ArrayDataProvider<TItem>
  | FullDataProvider<readonly TItem[]>
  | PagedDataProvider<TItem, string>;

export type ComboBoxProps<TItem> = {
  dataProvider: ComboBoxDataProvider<TItem>;
  getItemText: (item: TItem) => string;
  value?: string;
  defaultValue?: string;
  selectedIndex?: number;
  defaultSelectedIndex?: number;
  placeholder?: string;
  isInputAllowed?: boolean;
  variant?: Variant;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  onChange?: (value: string) => void;
  onLeave?: (value: string) => void;
  onSelectedIndexChange?: (index: number | undefined) => void;
  onSelect?: (index: number, item: TItem) => void;
  className?: string;
};
```

- `dataProvider` and `getItemText` are required. `getItemText` receives the original `TItem` and must return the text
  shown in the list and copied into the input when that item is selected.
- `dataProvider` accepts an array provider or a full provider whose loaded data is a readonly array, as well as a paged
  provider with `TQuery = string`. A non-string `PagedDataProvider<TItem, TQuery>` should be adapted outside the
  component to a string-query provider; the input text is intentionally the query contract.
- `value` / `defaultValue` are strings only. Typing calls `onChange(string)`. Selecting an item sets the input to
  `getItemText(item)` and calls `onChange` with that string. The original object is reported separately by `onSelect`.
  Supplying `value` makes the text controlled; otherwise `defaultValue` initializes internal state.
- `selectedIndex` / `defaultSelectedIndex` identify an option by its zero-based position in the **currently visible**
  result list. With a filtered full array, indices are assigned after local filtering. With a paged provider, indices
  address the accumulated items returned for the active query. They are not stable item IDs across different queries.
  The index controls list highlighting; provide a corresponding string `value` / `defaultValue` separately when the
  input should start with that item's display text. A selected filtered query is retained when the list closes and
  reopens so its index remains aligned; further typing starts a new query. Supplying `selectedIndex` makes the index
  controlled; explicitly passing `undefined` clears it.
- Typing clears the selected index and notifies `onSelectedIndexChange(undefined)` when it changes. Selecting an item
  notifies `onSelectedIndexChange(index)` when needed and calls `onSelect(index, item)`. `onSelect` receives the original
  provider item, not the `{id, label}` display projection used by `FloatingList`.
- `onLeave` receives the current string after focus leaves both the input and the portaled list. Moving focus between the
  field, trigger and list does not count as leaving.
- `isInputAllowed` defaults to `true`; when `false`, the input is read-only and opens the list when clicked. `disabled`
  and `readOnly` prevent opening. `variant` defaults to `"inherit"`; `autoFocus` and `className` are optional.

## 4. Provider Loading, Filtering & Paging

- An `ArrayDataProvider<TItem>` exposes its array immediately. A `FullDataProvider<readonly TItem[]>` is loaded when
  the list opens; its snapshot supplies loading and error states. Full-array results are filtered locally by a
  case-insensitive display-text prefix while the user types.
- A `PagedDataProvider<TItem, string>` receives the current input string in `load(query)` when the list opens and each
  time the query changes. The provider is responsible for returning the results for that query. ComboBox displays its
  accumulated items without applying a second local filter. Near the bottom of the scroll viewport, ComboBox calls
  `loadMore()`; the list shows a loading indicator while the next page is pending and preserves existing items if that
  page fails.
- Provider errors are displayed in the list. A successful empty result shows `No options available`; an empty filtered
  full-array result shows `No matching options`.
- Keep provider instances stable for their intended lifetime. `useArrayDataProvider(items)` is useful for parent-owned
  arrays; use `createFullDataProvider` or `createPagedDataProvider` for lazy or cursor-paged sources. Paged query-key
  caching and refresh behavior follow `SYS_DataProviders`.

## 5. Visual & Interaction Contract

- **CSS Module:** `litargy/src/components/ComboBox/ComboBox.module.css`; list styles live in
  `litargy/src/components/FloatingList/FloatingList.module.css`.
- The floating list has a `24rem` maximum height and is further clamped to the available space above or below the
  anchor. Long full or paged results scroll inside the list instead of expanding the page.
- The input exposes `role="combobox"` and `aria-expanded`; options use `role="option"` and report selection through
  `aria-selected`. Selecting closes the list and returns focus to the input. Escape or an outside pointer press dismisses
  the portal through `useFloating`.
- The portal inherits the nearest `.variant-*` class from the anchor and uses modal-aware z-index positioning.

## 6. Usage Example

```tsx
import {useMemo, useState} from "react";
import {ComboBox, createPagedDataProvider, type PagedDataProvider} from "litargy";

type Role = { id: number; name: string };

function RolePicker() {
  const roles: PagedDataProvider<Role, string> = useMemo(() => createPagedDataProvider<Role, string, number>({
    pageSize: 25,
    getQueryKey: (query) => query.trim().toLowerCase(),
    fetchPage: async ({query, cursor, limit}) => {
      const page = await searchRoles(query, cursor, limit);
      return {items: page.items, nextCursor: page.nextCursor, total: page.total};
    }
  }), []);
  const [value, setValue] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number>();

  return <ComboBox<Role>
    dataProvider={roles}
    getItemText={(role) => role.name}
    value={value}
    selectedIndex={selectedIndex}
    onChange={setValue}
    onSelectedIndexChange={setSelectedIndex}
    onSelect={(index, role) => console.log("visible index", index, "original role", role)}
  />;
}
```

For a simple full array, wrap a stable array with `useArrayDataProvider(items)` and pass it as `dataProvider`. When the
item is selected, `value` remains the display string while `onSelect` receives the full typed item.

## 7. Compatibility & Dependencies

The old string/object dispatch API (`StringComboBox`, `OptionComboBox`, `optionsMode`, and `onGetData`) has been
replaced. Migrate callers to a provider, a required `getItemText`, string-valued `value`/`onChange`, and `onSelect(index,
item)` where selected objects are needed.

External dependencies are React, `clsx` and the existing React DOM portal support. Internal dependencies are `Button`,
`FloatingList`, `useComboBoxData`, `useFloating`, `Variant`, theme styles and the shared Data Provider system.
