import {createDataProviderStore} from "./createDataProviderStore";
import {toDataProviderError} from "./dataProviderError";
import type {
    CursorDataPage,
    PagedData,
    PagedDataProvider,
    PagedDataProviderOptions
} from "./types";

const emptyPagedData = <TItem,>(): PagedData<TItem> => ({
    items: [],
    hasMore: false,
    isLoadingMore: false
});

const pageData = <TItem, TCursor extends {}>(page: CursorDataPage<TItem, TCursor>): PagedData<TItem> => ({
    items: page.items,
    hasMore: page.nextCursor !== null,
    isLoadingMore: false,
    ...(page.total === undefined ? {} : {total: page.total})
});

const validatePage = <TItem, TCursor extends {}>(page: CursorDataPage<TItem, TCursor>): CursorDataPage<TItem, TCursor> => {
    if (!page || typeof page !== "object" || !Array.isArray(page.items) || !("nextCursor" in page) || page.nextCursor === undefined) {
        throw new Error("Invalid cursor page result");
    }
    if (page.total !== undefined && (!Number.isFinite(page.total) || page.total < 0)) {
        throw new Error("Invalid cursor page total");
    }
    return page;
};

/** Creates a one-query-at-a-time provider that caches cursor pages and aggregates the active result. */
export const createPagedDataProvider = <TItem, TQuery, TCursor extends {}>(
    options: PagedDataProviderOptions<TItem, TQuery, TCursor>
): PagedDataProvider<TItem, TQuery> => {
    if (!Number.isInteger(options.pageSize) || options.pageSize < 1) {
        throw new RangeError("pageSize must be a positive integer");
    }

    const store = createDataProviderStore<PagedData<TItem>>({
        data: emptyPagedData<TItem>(),
        status: "idle",
        error: null
    });
    const pageCache = new Map<string, Map<TCursor | null, CursorDataPage<TItem, TCursor>>>();
    const pendingPages = new Map<string, Map<TCursor | null, Promise<CursorDataPage<TItem, TCursor>>>>();
    let activeQuery: TQuery;
    let hasActiveQuery = false;
    let activeQueryKey: string | undefined;
    let activeCursor: TCursor | null = null;
    let activeView = 0;
    let cacheVersion = 0;
    let pendingLoadMore: Promise<PagedData<TItem>> | null = null;

    const getCachedData = (queryKey: string) => {
        const pages = pageCache.get(queryKey);
        const items: TItem[] = [];
        const visited = new Set<TCursor | null>();
        let cursor: TCursor | null = null;
        let nextCursor: TCursor | null = null;
        let total: number | undefined;
        let pageCount = 0;

        while (pages?.has(cursor) && !visited.has(cursor)) {
            visited.add(cursor);
            const page = pages.get(cursor);
            if (!page) break;
            items.push(...page.items);
            if (page.total !== undefined) total = page.total;
            nextCursor = page.nextCursor;
            pageCount += 1;
            if (nextCursor === null) break;
            cursor = nextCursor;
        }

        return {
            data: {
                items,
                hasMore: pageCount > 0 && nextCursor !== null,
                isLoadingMore: false,
                ...(total === undefined ? {} : {total})
            } satisfies PagedData<TItem>,
            nextCursor: pageCount > 0 ? nextCursor : null,
            hasCachedPage: pageCount > 0
        };
    };

    const requestPage = (
        query: TQuery,
        queryKey: string,
        cursor: TCursor | null,
        requestCacheVersion: number
    ): Promise<CursorDataPage<TItem, TCursor>> => {
        const cached = pageCache.get(queryKey)?.get(cursor);
        if (cached) return Promise.resolve(cached);

        const existing = pendingPages.get(queryKey)?.get(cursor);
        if (existing) return existing;

        let request: Promise<CursorDataPage<TItem, TCursor>>;
        request = Promise.resolve()
            .then(() => options.fetchPage({query, cursor, limit: options.pageSize}))
            .then(validatePage)
            .then((page) => {
                if (requestCacheVersion === cacheVersion) {
                    let queryPages = pageCache.get(queryKey);
                    if (!queryPages) {
                        queryPages = new Map();
                        pageCache.set(queryKey, queryPages);
                    }
                    queryPages.set(cursor, page);
                }
                return page;
            })
            .catch((error: unknown) => {
                throw toDataProviderError(error);
            });

        let queryRequests = pendingPages.get(queryKey);
        if (!queryRequests) {
            queryRequests = new Map();
            pendingPages.set(queryKey, queryRequests);
        }
        queryRequests.set(cursor, request);
        const removeRequest = () => {
            const current = pendingPages.get(queryKey);
            if (current?.get(cursor) !== request) return;
            current.delete(cursor);
            if (!current.size) pendingPages.delete(queryKey);
        };
        void request.then(removeRequest, removeRequest);
        return request;
    };

    const getQueryKey = (query: TQuery) => {
        const key = options.getQueryKey(query);
        if (typeof key !== "string") throw new Error("getQueryKey must return a string");
        return key;
    };

    const load = async (query: TQuery): Promise<PagedData<TItem>> => {
        let queryKey: string;
        try {
            queryKey = getQueryKey(query);
        } catch (error) {
            const providerError = toDataProviderError(error);
            const current = store.getSnapshot();
            store.setSnapshot({...current, status: "error", error: providerError});
            throw providerError;
        }

        const view = ++activeView;
        activeQuery = query;
        hasActiveQuery = true;
        activeQueryKey = queryKey;
        activeCursor = null;
        pendingLoadMore = null;

        const cached = getCachedData(queryKey);
        if (cached.hasCachedPage) {
            activeCursor = cached.nextCursor;
            store.setSnapshot({data: cached.data, status: "success", error: null});
            return cached.data;
        }

        const pendingData = emptyPagedData<TItem>();
        store.setSnapshot({data: pendingData, status: "loading", error: null});
        const requestCacheVersion = cacheVersion;

        try {
            const page = await requestPage(query, queryKey, null, requestCacheVersion);
            const loadedData = requestCacheVersion === cacheVersion
                ? getCachedData(queryKey).data
                : pageData(page);
            if (view === activeView && queryKey === activeQueryKey) {
                activeCursor = page.nextCursor;
                store.setSnapshot({data: loadedData, status: "success", error: null});
            }
            return loadedData;
        } catch (error) {
            const providerError = toDataProviderError(error);
            if (view === activeView && queryKey === activeQueryKey) {
                store.setSnapshot({data: pendingData, status: "error", error: providerError});
            }
            throw providerError;
        }
    };

    const loadMore = (): Promise<PagedData<TItem>> => {
        const current = store.getSnapshot();
        if (
            !hasActiveQuery ||
            activeQueryKey === undefined ||
            activeCursor === null ||
            !current.data?.hasMore ||
            current.status === "loading"
        ) {
            return Promise.resolve(current.data ?? emptyPagedData<TItem>());
        }
        if (pendingLoadMore) return pendingLoadMore;

        const query = activeQuery;
        const queryKey = activeQueryKey;
        const cursor = activeCursor;
        const view = activeView;
        const requestCacheVersion = cacheVersion;
        const currentData = current.data;
        store.setSnapshot({
            data: {...currentData, isLoadingMore: true},
            status: "success",
            error: null
        });

        const request = requestPage(query, queryKey, cursor, requestCacheVersion).then((page) => {
            const loadedData = requestCacheVersion === cacheVersion
                ? getCachedData(queryKey).data
                : {
                    items: [...currentData.items, ...page.items],
                    hasMore: page.nextCursor !== null,
                    isLoadingMore: false,
                    ...(page.total === undefined && currentData.total === undefined
                        ? {}
                        : {total: page.total ?? currentData.total})
                };
            if (view === activeView && queryKey === activeQueryKey && requestCacheVersion === cacheVersion) {
                activeCursor = page.nextCursor;
                store.setSnapshot({data: loadedData, status: "success", error: null});
            }
            return loadedData;
        }).catch((error: unknown) => {
            const providerError = toDataProviderError(error);
            if (view === activeView && queryKey === activeQueryKey && requestCacheVersion === cacheVersion) {
                store.setSnapshot({
                    data: {...currentData, isLoadingMore: false},
                    status: "error",
                    error: providerError
                });
            }
            throw providerError;
        });
        pendingLoadMore = request;
        const clearRequest = () => {
            if (pendingLoadMore === request) pendingLoadMore = null;
        };
        void request.then(clearRequest, clearRequest);
        return request;
    };

    const refresh = async (): Promise<PagedData<TItem>> => {
        cacheVersion += 1;
        pageCache.clear();
        pendingPages.clear();
        pendingLoadMore = null;
        if (!hasActiveQuery) {
            activeCursor = null;
            const data = emptyPagedData<TItem>();
            store.setSnapshot({data, status: "idle", error: null});
            return data;
        }
        return load(activeQuery);
    };

    return {
        getSnapshot: store.getSnapshot,
        subscribe: store.subscribe,
        load,
        loadMore,
        refresh
    };
};
