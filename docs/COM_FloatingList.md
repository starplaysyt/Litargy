# COM_FloatingList

## 1. Purpose & Responsibility

`FloatingList` renders a scrollable listbox from parent-provided values and lifecycle state (`"loading" | "error" |
"success"`). It supports strings and identified `{ id, label }` options. It does not fetch data or manage portal positioning;
those responsibilities belong to a controller such as `ComboBox` together with `useFloating`.

## 2. Props & Types

```ts
export type FloatingListStage = "loading" | "error" | "success";
export type FloatingListOption = { id: string | number; label: string };

export type FloatingListProps = {
  stage: FloatingListStage;
  values: string | string[]; // string mode
  initialSelected?: string;
  onSelect?: (value: string) => void;
  maxHeight?: CSSProperties["maxHeight"];
  isLoadingMore?: boolean;
  loadMoreError?: string;
  onScroll?: UIEventHandler<HTMLDivElement>;
  variant?: Variant;
  className?: string;
};
```

For identified options set `itemType="option"`, pass `FloatingListOption[] | string`, use a string-or-number
`initialSelected`, and receive the selected `{id, label}` from `onSelect`. IDs are compared by both type and value;
labels may repeat. `selected` controls the highlighted value; explicitly passing `undefined` clears it. Without that prop,
selection is held locally. `emptyText` renders an empty-success message; without it, an empty successful list renders
nothing.

`maxHeight` optionally overrides the default `min(24rem, 60vh)` viewport height. The list scrolls internally when its
content exceeds that limit. `onScroll` is attached to the listbox itself. `isLoadingMore` displays a trailing spinner,
and `loadMoreError` displays a trailing alert without hiding already-loaded options. `stage="error"` instead renders the
error state for an initial or otherwise empty result.

## 3. Visual & Styling Contract

- **CSS Module:** `litargy/src/components/FloatingList/FloatingList.module.css`
- The list uses theme surface, border, shadow and spacing tokens, a bounded height, internal vertical scrolling and
  contained overscroll. Loading and incremental-loading states share the theme spinner; errors use the danger variant.

## 4. Compatibility Matrix

| Context                                    | Behavior                                                                                          | Notes                                                                                |
|:-------------------------------------------|:--------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------------|
| Portaled inside `ComboBox` (`useFloating`) | Receives inherited `.variant-*` class and a viewport-derived maximum height.                      | Selection returns the projected visible index; ComboBox maps it to the original item. |
| Standalone inside `Panel` / `Modal`        | Renders inline as a `role="listbox"` with its own bounded scroll viewport.                        | Supports either strings or identified options.                                       |
| Paged results                              | Can show a trailing loading spinner or an incremental-load error while keeping existing options. | The parent handles `loadMore()` from `onScroll`.                                    |

## 5. Usage Example

```tsx
import {FloatingList} from "litargy";

<FloatingList
  stage="success"
  values={[{id: 0, label: "North"}, {id: 1, label: "South"}]}
  itemType="option"
  selected={0}
  maxHeight="18rem"
  onSelect={(option) => setPicked(option)}
/>
```

## 6. Dependencies

React, `clsx`, the internal `Icon` component, `Variant`, and shared theme/variant/typography styles.
