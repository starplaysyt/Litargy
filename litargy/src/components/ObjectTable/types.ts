import type {MouseEvent, ReactNode} from "react";
import type {Variant} from "../../types/variant";
import type {FloatingListOption} from "../FloatingList/FloatingList";

/** Row selection behavior for ObjectTable. */
export type ObjectTableSelectionMode = "disabled" | "single" | "multiple";
/** Column sizing and visibility. */
export type ObjectTableColumnMode = "default" | "doubled" | "fill" | "hidden";
/** Primitive row identifier. */
export type ObjectTableId = string | number;
/** Visual preset for ObjectTableHeader. */
export type ObjectTableHeaderVariant = "summary" | "search" | "compact";
/** Visual preset for ObjectTableFooter. */
export type ObjectTableFooterVariant = "pagination" | "simple" | "status";
/** Server page request. */
export type ObjectTablePageRequest = { page: number; pageSize: number; skip: number; search: string };
/** Server page result. */
export type ObjectTablePageResult<T> = { items: T[]; total: number };
/** A single persisted field change. */
export type TableFieldChange<T extends Record<string, unknown>> = {
    recordId: ObjectTableId;
    field: keyof T & string;
    value: T[keyof T];
};
/** Result for one field in a deferred save. */
export type TableFieldSaveResult<T extends Record<string, unknown>> = {
    recordId: ObjectTableId;
    field: keyof T & string;
    error?: string;
};
/** Converts between a field and its editor's value. */
export type ObjectTableEditorCodec<T, K extends keyof T, V> = {
    toInput: (value: T[K], record: T) => V;
    fromInput: (value: V, record: T) => T[K];
};
type EditorCodecOption<T, K extends keyof T, V> = unknown extends T[K]
    ? { codec?: ObjectTableEditorCodec<T, K, V> }
    : [T[K]] extends [V] ? [V] extends [T[K]]
            ? { codec?: ObjectTableEditorCodec<T, K, V> }
            : { codec: ObjectTableEditorCodec<T, K, V> }
        : { codec: ObjectTableEditorCodec<T, K, V> };
/** Configuration for a built-in cell editor. */
export type ObjectTableEditor<T, K extends keyof T> =
    | ({ type: "text"; placeholder?: string } & EditorCodecOption<T, K, string>)
    | ({
    type: "number";
    min?: number;
    max?: number;
    step?: number;
    allowDecimal?: boolean;
    allowNegative?: boolean
} & EditorCodecOption<T, K, number | null>)
    | ({ type: "date"; minDate?: string; maxDate?: string; isInputAllowed?: boolean } & EditorCodecOption<T, K, string>)
    | ({
    type: "comboBox";
    onGetData: (record: T) => Promise<FloatingListOption[] | string>;
    isInputAllowed?: boolean;
    placeholder?: string
} & EditorCodecOption<T, K, string | number | undefined>);
/** Table column configuration, keyed to the record field. */
export type ObjectTableColumn<T extends Record<string, unknown>> = {
    [K in keyof T & string]: {
        key: K;
        caption?: string;
        headerContent?: ReactNode;
        mode?: ObjectTableColumnMode;
        isInput?: boolean;
        formatInput?: (value: T[K], record: T) => string;
        parseInput?: (text: string, record: T) => T[K];
        editor?: ObjectTableEditor<T, K>;
    }
}[keyof T & string];
/** Helpers for custom cell content and input. */
export type ObjectTableCellHelpers<T extends Record<string, unknown>> = {
    onInputComplete: (value: T[keyof T]) => void;
    onInputClick: (event: MouseEvent) => void;
    disabled: boolean;
    error?: string;
};
/** Shared data controller modes. */
export type TableDataMode = "local" | "immediate" | "deferred";
/** Options supplied by the owner of a table data controller. */
export type TableDataProviderOptions<T extends Record<string, unknown>> = {
    mode: TableDataMode;
    elementIdentifier?: keyof T & string;
    data?: T[];
    onFetchPage?: (request: ObjectTablePageRequest) => Promise<ObjectTablePageResult<T>>;
    onSaveChange?: (change: TableFieldChange<T>) => Promise<void>;
    onSaveChanges?: (changes: TableFieldChange<T>[]) => Promise<TableFieldSaveResult<T>[]>;
};
/** Public interface of the owner-managed data controller. */
export type TableDataProvider<T extends Record<string, unknown>> = {
    mode: TableDataMode;
    elementIdentifier: keyof T & string;
    rows: T[];
    total: number;
    loading: boolean;
    saving: boolean;
    error: string | null;
    fieldErrors: TableFieldSaveResult<T>[];
    pendingChanges: TableFieldChange<T>[];
    lockedIds: ObjectTableId[];
    load: (request: ObjectTablePageRequest) => Promise<void>;
    save: () => Promise<void>;
    change: (record: T, field: keyof T & string, value: T[keyof T], validate?: ObjectTableChangeHandler<T>) => Promise<void>;
};
/** Validates or transforms a proposed record; undefined rejects it. */
export type ObjectTableChangeHandler<T extends Record<string, unknown>> = (oldRecord: T, proposedRecord: T) => T | undefined | Promise<T | undefined>;
/** Props for the generic ObjectTable container. */
export type ObjectTableProps<T extends Record<string, unknown>> = {
    dataProvider: TableDataProvider<T>;
    columns: ObjectTableColumn<T>[];
    onCellPaint?: (record: T, column: ObjectTableColumn<T>, helpers: ObjectTableCellHelpers<T>) => ReactNode;
    onElementChanged?: ObjectTableChangeHandler<T>;
    selectionMode?: ObjectTableSelectionMode;
    selectedIds?: ObjectTableId[];
    defaultSelectedIds?: ObjectTableId[];
    page?: number;
    defaultPage?: number;
    pageSize?: number;
    defaultPageSize?: number;
    pageSizeOptions?: number[];
    variant?: Variant;
    onSelectionChanged?: (id: ObjectTableId | null) => void;
    onSelectionChangedRange?: (ids: ObjectTableId[]) => void;
    onElementClick?: (id: ObjectTableId) => void;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    children?: ReactNode;
    className?: string;
};
