import type {DataProvider, DataProviderSnapshot} from "./types";

export type MutableDataProviderStore<TData> = DataProvider<TData> & {
    setSnapshot: (snapshot: DataProviderSnapshot<TData>) => void;
};

export const createDataProviderStore = <TData>(
    initialSnapshot: DataProviderSnapshot<TData> = {
        data: undefined,
        status: "idle",
        error: null
    }
): MutableDataProviderStore<TData> => {
    let snapshot = initialSnapshot;
    const listeners = new Set<() => void>();

    const getSnapshot = () => snapshot;
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    };
    const setSnapshot = (next: DataProviderSnapshot<TData>) => {
        if (
            Object.is(snapshot.data, next.data) &&
            snapshot.status === next.status &&
            snapshot.error === next.error
        ) return;
        snapshot = next;
        for (const listener of [...listeners]) listener();
    };

    return {getSnapshot, subscribe, setSnapshot};
};
