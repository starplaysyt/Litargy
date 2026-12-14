import type { ReactNode } from "react";
import type { Variant } from "../../types/variant";

/** Row selection behavior for ObjectTable. */
export type ObjectTableSelectionMode = "disabled" | "single" | "multiple";

/** Column sizing / visibility directive mapped in field order. */
export type ObjectTableColumnMode = "default" | "doubled" | "fill" | "hidden";

/** Valid primitive row identifier extracted via elementIdentifier. */
export type ObjectTableId = string | number;

/** Visual preset for ObjectTableHeader. */
export type ObjectTableHeaderVariant = "summary" | "search" | "compact";

/** Visual preset for ObjectTableFooter. */
export type ObjectTableFooterVariant = "pagination" | "simple" | "status";

/** Request payload passed to async server pagination handler onFetchPage. */
export type ObjectTablePageRequest = {
  page: number;
  pageSize: number;
  skip: number;
  search: string;
};

/** Response payload expected from async server pagination handler onFetchPage. */
export type ObjectTablePageResult<T> = {
  items: T[];
  total: number;
};

/** Resolved column descriptor derived from object keys, fields, captions, and columnsMode. */
export type ObjectTableColumn<T extends Record<string, unknown>> = {
  key: keyof T & string;
  caption: string;
  mode: ObjectTableColumnMode;
  render?: (value: T[keyof T], item: T) => ReactNode;
};

/** Props for the generic ObjectTable container component. */
export type ObjectTableProps<T extends Record<string, unknown>> = {
  data?: T[];
  onFetchPage?: (request: ObjectTablePageRequest) => Promise<ObjectTablePageResult<T>>;
  fields?: (keyof T & string)[];
  captions?: string[];
  columnsMode?: ObjectTableColumnMode[];
  renderCell?: { [K in keyof T & string]?: (value: T[K], item: T) => ReactNode };
  selectionMode?: ObjectTableSelectionMode;
  elementIdentifier?: (keyof T & string) | (string & {});
  selectedIds?: ObjectTableId[];
  defaultSelectedIds?: ObjectTableId[];
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  totalItems?: number;
  variant?: Variant;
  onSelectionChanged?: (id: ObjectTableId | null) => void;
  onSelectionChangedRange?: (ids: ObjectTableId[]) => void;
  onElementClick?: (id: ObjectTableId) => void;
  onElementDoubleClick?: (id: ObjectTableId) => void;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  children?: ReactNode;
  className?: string;
};
