import { createContext, useContext } from "react";
import type { Variant } from "../../types/variant";
import type {
  ObjectTableColumn,
  ObjectTableId,
  ObjectTableSelectionMode
} from "./types";

/** Shared context value connecting ObjectTable with ObjectTableHeader, ObjectTableBody, and ObjectTableFooter. */
export type ObjectTableContextValue<T extends Record<string, unknown> = Record<string, unknown>> = {
  rows: T[];
  columns: ObjectTableColumn<T>[];
  selectionMode: ObjectTableSelectionMode;
  elementIdentifier: string;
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
  handleRowDoubleClick: (item: T) => void;
  handleCheckboxToggle: (item: T) => void;
  retryFetch: () => void;
};

/** React context storing generic ObjectTable state and interaction delegates. */
export const ObjectTableContext = createContext<ObjectTableContextValue | null>(null);

/** Returns the typed ObjectTableContext, throwing an error if used outside ObjectTable. */
export const useObjectTableContext = <
  T extends Record<string, unknown> = Record<string, unknown>
>(): ObjectTableContextValue<T> => {
  const ctx = useContext(ObjectTableContext);
  if (!ctx) {
    throw new Error("ObjectTable subcomponents must be rendered inside an ObjectTable.");
  }
  return ctx as ObjectTableContextValue<T>;
};
