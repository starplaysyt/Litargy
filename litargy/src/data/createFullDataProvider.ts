import type {FullDataProvider} from "./types";
import {createDataProviderStore} from "./createDataProviderStore";
import {toDataProviderError} from "./dataProviderError";

/** Creates a lazy provider that caches its first successful full-data response. */
export const createFullDataProvider = <TData>(loadData: () => Promise<TData>): FullDataProvider<TData> => {
    const store = createDataProviderStore<TData>();
    let hasLoaded = false;
    let cachedData: TData | undefined;
    let inFlight: Promise<TData> | null = null;

    const load = () => {
        if (hasLoaded) return Promise.resolve(cachedData as TData);
        if (inFlight) return inFlight;

        store.setSnapshot({data: undefined, status: "loading", error: null});
        const request = Promise.resolve().then(loadData).then(
            (data) => {
                hasLoaded = true;
                cachedData = data;
                store.setSnapshot({data, status: "success", error: null});
                return data;
            },
            (error: unknown) => {
                const providerError = toDataProviderError(error);
                store.setSnapshot({data: undefined, status: "error", error: providerError});
                throw providerError;
            }
        );
        inFlight = request;
        void request.then(
            () => {
                if (inFlight === request) inFlight = null;
            },
            () => {
                if (inFlight === request) inFlight = null;
            }
        );
        return request;
    };

    return {
        getSnapshot: store.getSnapshot,
        subscribe: store.subscribe,
        load
    };
};
