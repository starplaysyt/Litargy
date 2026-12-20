import {useSyncExternalStore} from "react";
import type {DataProvider, DataProviderSnapshot} from "../data/types";

/** Reads a data provider snapshot and subscribes the component to its updates. */
export const useDataProvider = <TData>(provider: DataProvider<TData>): DataProviderSnapshot<TData> =>
    useSyncExternalStore(provider.subscribe, provider.getSnapshot, provider.getSnapshot);
