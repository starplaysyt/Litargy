import {useMemo} from "react";
import {createDataProviderStore} from "../data/createDataProviderStore";
import type {ArrayDataProvider} from "../data/types";

/** Adapts a parent-owned readonly array without copying it. */
export const useArrayDataProvider = <TItem>(items: readonly TItem[]): ArrayDataProvider<TItem> =>
    useMemo(() => {
        const store = createDataProviderStore<readonly TItem[]>({data: items, status: "success", error: null});
        return {
            getSnapshot: store.getSnapshot,
            subscribe: store.subscribe,
            load: () => Promise.resolve(items)
        };
    }, [items]);
