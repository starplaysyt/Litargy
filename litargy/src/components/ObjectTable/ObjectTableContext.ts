import {createContext, useContext} from "react";
import type {Variant} from "../../types/variant";
import type {
    ObjectTableColumn,
    ObjectTableId,
    ObjectTableProps,
    ObjectTableSelectionMode,
    TableDataProvider
} from "./types";

/** Shared state connecting the table slots. */
export type ObjectTableContextValue<T extends Record<string, unknown> = Record<string, unknown>> = {
    rows: T[];
    columns: ObjectTableColumn<T>[];
    selectionMode: ObjectTableSelectionMode;
    selectedIds: ObjectTableId[];
    selectedSet: Set<ObjectTableId>;
    page: number;
    pageSize: number;
    pageSizeOptions: number[];
    totalCount: number;
    totalPages: number;
    loading: boolean;
    error: string | null;
    search: string;
    variant: Variant;
    getRowId: (item: T) => ObjectTableId;
    setPage: (nextPage: number) => void;
    setPageSize: (nextSize: number) => void;
    setSearch: (nextSearch: string) => void;
    clearSelection: () => void;
    toggleAllVisible: () => void;
    handleRowClick: (item: T) => void;
    handleCheckboxToggle: (item: T) => void;
    retryFetch: () => void;
    dataProvider: TableDataProvider<T>;
    onCellPaint?: ObjectTableProps<T>["onCellPaint"];
    onElementChanged?: ObjectTableProps<T>["onElementChanged"];
};

/** React context storing table state and delegates. */
export const ObjectTableContext = createContext<ObjectTableContextValue | null>(null);

/** Returns the typed table context. */
export const useObjectTableContext = <T extends Record<string, unknown> = Record<string, unknown>>(): ObjectTableContextValue<T> => {
    const context = useContext(ObjectTableContext);
    if (!context) throw new Error("ObjectTable subcomponents must be rendered inside an ObjectTable.");
    return context as unknown as ObjectTableContextValue<T>;
};
