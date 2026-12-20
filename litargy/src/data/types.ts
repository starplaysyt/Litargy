/** Loading lifecycle for a data provider. */
export type DataProviderStatus = "idle" | "loading" | "success" | "error";

/** Observable state exposed by a data provider. */
export type DataProviderSnapshot<TData> = {
    data: TData | undefined;
    status: DataProviderStatus;
    error: Error | null;
};

/** Subscribable data store consumed through a React hook. */
export type DataProvider<TData> = {
    getSnapshot: () => DataProviderSnapshot<TData>;
    subscribe: (listener: () => void) => () => void;
};

/** Full-data provider with a lazy one-shot load operation. */
export type FullDataProvider<TData> = DataProvider<TData> & {
    load: () => Promise<TData>;
};

/** Array-backed provider that exposes the parent's readonly array reference. */
export type ArrayDataProvider<TItem> = DataProvider<readonly TItem[]> & {
    load: () => Promise<readonly TItem[]>;
};

/** Data returned by one cursor-based page request. */
export type CursorDataPage<TItem, TCursor extends {} = string> = {
    items: readonly TItem[];
    nextCursor: TCursor | null;
    total?: number;
};

/** Request sent to a cursor-based page loader. */
export type CursorDataPageRequest<TQuery, TCursor extends {} = string> = {
    query: TQuery;
    cursor: TCursor | null;
    limit: number;
};

/** Accumulated data and paging state for the active query. */
export type PagedData<TItem> = {
    items: readonly TItem[];
    hasMore: boolean;
    isLoadingMore: boolean;
    total?: number;
};

/** Options for a cursor-based data provider. */
export type PagedDataProviderOptions<TItem, TQuery, TCursor extends {} = string> = {
    pageSize: number;
    getQueryKey: (query: TQuery) => string;
    fetchPage: (request: CursorDataPageRequest<TQuery, TCursor>) => Promise<CursorDataPage<TItem, TCursor>>;
};

/** Cursor-based provider that caches pages and publishes the accumulated active result. */
export type PagedDataProvider<TItem, TQuery> = DataProvider<PagedData<TItem>> & {
    load: (query: TQuery) => Promise<PagedData<TItem>>;
    loadMore: () => Promise<PagedData<TItem>>;
    refresh: () => Promise<PagedData<TItem>>;
};
