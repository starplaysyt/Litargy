import {useCallback, useEffect, useMemo, useRef} from "react";
import type {ArrayDataProvider, DataProvider, FullDataProvider, PagedData, PagedDataProvider} from "../../data/types";
import {useDataProvider} from "../../hooks/useDataProvider";
import type {FloatingListStage} from "../FloatingList/FloatingList";

/** Full-array or string-query paged providers accepted by ComboBox. */
export type ComboBoxDataProvider<TItem> =
    | ArrayDataProvider<TItem>
    | FullDataProvider<readonly TItem[]>
    | PagedDataProvider<TItem, string>;

/** An item paired with its index in the currently visible result list. */
export type ComboBoxIndexedItem<TItem> = {
    index: number;
    item: TItem;
    label: string;
};

type UseComboBoxDataOptions<TItem> = {
    dataProvider: ComboBoxDataProvider<TItem>;
    getItemText: (item: TItem) => string;
    isOpen: boolean;
    query: string | null;
};

const isPagedProvider = <TItem,>(provider: ComboBoxDataProvider<TItem>): provider is PagedDataProvider<TItem, string> =>
    "loadMore" in provider;

/** Subscribes to a ComboBox provider, loads its active result and indexes the visible items. */
export const useComboBoxData = <TItem,>({dataProvider, getItemText, isOpen, query}: UseComboBoxDataOptions<TItem>) => {
    const providerForSnapshot = dataProvider as DataProvider<readonly TItem[] | PagedData<TItem>>;
    const snapshot = useDataProvider(providerForSnapshot);
    const isPaged = isPagedProvider(dataProvider);
    const pagedData = isPaged ? snapshot.data as PagedData<TItem> | undefined : undefined;
    const sourceItems: readonly TItem[] = isPaged
        ? pagedData?.items ?? []
        : (snapshot.data as readonly TItem[] | undefined) ?? [];
    const activeRequest = useRef<{ provider: ComboBoxDataProvider<TItem>; query: string | null } | null>(null);

    useEffect(() => {
        if (!isOpen) {
            activeRequest.current = null;
            return;
        }

        const requestQuery = isPaged ? query ?? "" : null;
        const previous = activeRequest.current;
        if (previous?.provider === dataProvider && previous.query === requestQuery) return;
        activeRequest.current = {provider: dataProvider, query: requestQuery};

        if (isPagedProvider(dataProvider)) {
            void dataProvider.load(requestQuery ?? "").catch(() => undefined);
        } else if (snapshot.status !== "success") {
            void dataProvider.load().catch(() => undefined);
        }
    }, [dataProvider, isOpen, isPaged, query, snapshot.status]);

    const items = useMemo(() => {
        const labelled = sourceItems.map((item) => ({item, label: getItemText(item)}));
        const filtered = isPaged || query === null
            ? labelled
            : labelled.filter(({label}) => label.toLowerCase().startsWith(query.toLowerCase()));
        return filtered.map(({item, label}, index): ComboBoxIndexedItem<TItem> => ({index, item, label}));
    }, [getItemText, isPaged, query, sourceItems]);

    const hasLoadedItems = sourceItems.length > 0;
    const loadMoreError = isPaged && snapshot.status === "error" && hasLoadedItems
        ? snapshot.error?.message ?? "Failed to load more options"
        : undefined;
    const stage: FloatingListStage = snapshot.status === "error" && !hasLoadedItems
        ? "error"
        : snapshot.status === "success" || loadMoreError
            ? "success"
            : "loading";

    const loadMore = useCallback(() => {
        if (!isPagedProvider(dataProvider)) return;
        const current = dataProvider.getSnapshot();
        const data = current.data as PagedData<TItem> | undefined;
        if (!data?.hasMore || data.isLoadingMore || current.status === "loading") return;
        void dataProvider.loadMore().catch(() => undefined);
    }, [dataProvider]);

    return {
        items,
        stage,
        errorMessage: snapshot.error?.message ?? "Failed to load options",
        loadMoreError,
        isLoadingMore: isPaged && Boolean(pagedData?.isLoadingMore),
        loadMore
    };
};
