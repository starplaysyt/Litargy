# SYS_DataProviders

## 1. Purpose & Scope

The Data Providers system separates data acquisition and provider-owned state from components that present data. A
consumer receives a typed provider instance through a prop and subscribes to its snapshot with `useDataProvider`.
Providers do not render UI, select values, or decide how loading and error states appear.

The system provides a generic observable data store, a lazy full-data loader, a cursor-paged collection provider, and a
React hook adapter for parent-owned arrays. It does not perform persistence, define application-specific query
semantics, or require a particular UI component.

## 2. Architecture & Decisions Log

| Date       | Decision                                                                                                                                         | Rationale                                                                                                                               |
|:-----------|:-------------------------------------------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------|
| 2026-12-20 | Pass generic provider instances through props; connect React consumers using an external-store subscription hook.                                 | Separates data state from presentation and supports multiple consumers of one provider instance.                                        |
| 2026-12-20 | Keep full, cursor-paged, and parent-array sources as separate implementations of the provider store contract.                                     | Full loading, page caching, and borrowed-array ownership have different lifecycles.                                                     |
| 2026-12-20 | Cache successful full responses per provider instance; permit a retry after a failed request.                                                     | Repeated successful loads are cheap while transient failures remain recoverable.                                                        |
| 2026-12-20 | Cache cursor pages by explicit query key and cursor, while publishing the accumulated pages for the active query.                                 | Consumers need a stable current collection without losing cached pages for other queries.                                               |
| 2026-12-20 | A paged provider has one active query. `refresh()` clears all query page caches and reloads that active query.                                    | Keeps the visible snapshot unambiguous while making refresh semantics explicit.                                                         |
| 2026-12-20 | Adapt parent arrays by reference; replace the adapter when the parent supplies a new array reference.                                              | Avoids duplicating parent-owned data and follows immutable React update conventions.                                                     |

## 3. Configuration / Tokens / Contracts

### 3.1 Public Contracts

`DataProvider<TData>` exposes `getSnapshot()` and `subscribe(listener)`. Its snapshot is:

```ts
export type DataProviderSnapshot<TData> = {
  data: TData | undefined;
  status: "idle" | "loading" | "success" | "error";
  error: Error | null;
};
```

`FullDataProvider<TData>` adds `load(): Promise<TData>`. `PagedDataProvider<TItem, TQuery>` exposes `load(query)`,
`loadMore()`, and `refresh()` with a `PagedData<TItem>` result containing accumulated `items`, `hasMore`,
`isLoadingMore`, and optional `total`.

### 3.2 Full Data Provider

`createFullDataProvider<TData>(loadData)` returns a lazy provider. The first `load()` invokes `loadData`; simultaneous
calls share the in-flight request. A successful response is stored for the lifetime of the provider instance and later
`load()` calls return it without invoking the callback again. A rejected request sets the snapshot error and is not
cached, so a later `load()` retries.

```tsx
const provider = createFullDataProvider(async () => fetchUsers());
const snapshot = useDataProvider(provider);

<Button text="Load users" onClick={() => void provider.load().catch(() => undefined)} />
```

### 3.3 Cursor-Paged Provider

`createPagedDataProvider<TItem, TQuery, TCursor>(options)` requires a positive `pageSize`, a stable
`getQueryKey(query)`, and a `fetchPage` callback. The callback receives `{ query, cursor, limit }` and returns
`{ items, nextCursor, total? }`. `null` as `nextCursor` marks the last page; the cursor type itself must exclude `null` and `undefined`.

`load(query)` makes the query active and publishes its first page or the already-cached pages for that query.
`loadMore()` requests the current next cursor and appends the returned page. The provider caches successful pages by
`getQueryKey(query)` and cursor, and deduplicates concurrent requests for the same page. Pages are appended exactly as
returned; the source must avoid overlapping cursors or provide non-overlapping pages. Query keys must be stable and
unique for equivalent query results; the provider does not serialize arbitrary query objects.

Only the active query is exposed in the snapshot. Previously cached queries remain available until `refresh()`. Calling
`refresh()` clears all page caches and reloads the active query. An initial-page error leaves the active result empty;
a next-page error preserves already-loaded items and the current cursor so the request can be retried.

```tsx
const provider = createPagedDataProvider<User, string, number>({
  pageSize: 25,
  getQueryKey: (query) => query.trim().toLowerCase(),
  fetchPage: async ({ query, cursor, limit }) => {
    const result = await fetchUserPage({ query, offset: cursor ?? 0, limit });
    const nextOffset = (cursor ?? 0) + result.items.length;
    return {
      items: result.items,
      nextCursor: nextOffset < result.total ? nextOffset : null,
      total: result.total
    };
  }
});

const snapshot = useDataProvider(provider);
useEffect(() => {
  void provider.load(search).catch(() => undefined);
}, [provider, search]);
```

### 3.4 Parent-Owned Array Provider

`useArrayDataProvider<TItem>(items)` returns a provider whose snapshot and `load()` result refer to the supplied
`readonly TItem[]`; the array is not cloned. A new array reference creates an updated provider instance. Mutating an
array in place does not notify React consumers and is not supported as an update mechanism.

```tsx
const provider = useArrayDataProvider(items);
const snapshot = useDataProvider(provider);
```

### 3.5 React Subscription

`useDataProvider(provider)` uses `useSyncExternalStore` to subscribe to provider changes and returns the current typed
snapshot. Provider snapshots remain referentially stable until the store publishes an update. Components render their
own loading, error, empty, and success UI based on that snapshot.

## 4. Integration & Usage Rules

- Create provider instances in a stable owner scope, then pass them to consumer components through props.
- Call `useDataProvider` inside React components; do not read `getSnapshot()` as a substitute for a React subscription.
- Treat parent-owned arrays and query inputs immutably. Replace array references when their contents change.
- Use a distinct provider instance for each independent active paged view. One paged provider exposes one active query
  at a time, although it can retain page caches for previous query keys.
- Handle rejected `load`, `loadMore`, and `refresh` promises when invoking them from event handlers or effects. The
  provider also publishes the normalized error in its snapshot.
- Do not add fetching, selection, filtering presentation, or error UI to the provider store itself.

## 5. Dependencies

React `useSyncExternalStore` from the existing React peer dependency. No additional runtime package is required.

## 6. Open Questions / Limitations

- Page caches live for the provider instance lifetime unless `refresh()` clears them; no time-based expiration is
  implemented.
- Query-key correctness is the caller's responsibility. Different queries that return the same key intentionally
  share cached pages.
- The array adapter follows reference replacement and does not detect in-place mutations.
- `ComboBox<TItem>` consumes `ArrayDataProvider<TItem>`, `FullDataProvider<readonly TItem[]>`, or
  `PagedDataProvider<TItem, string>`. It subscribes through `useDataProvider`, locally filters full arrays by the
  display-text callback, and passes string queries to paged providers. Non-string paged query contracts should be adapted
  at the application boundary.
