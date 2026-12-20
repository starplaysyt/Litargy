import clsx from "clsx";
import {useCallback, useEffect, useMemo, useState} from "react";
import styles from "./ObjectTable.module.css";
import {ObjectTableContext, type ObjectTableContextValue} from "./ObjectTableContext";
import type {ObjectTableId, ObjectTableProps} from "./types";

/** Coordinates a data provider, selection, pagination, and table slots. */
export const ObjectTable = <T extends Record<string, unknown>>({
                                                                   dataProvider,
                                                                   columns,
                                                                   onCellPaint,
                                                                   onElementChanged,
                                                                   selectionMode = "disabled",
                                                                   selectedIds: controlledSelectedIds,
                                                                   defaultSelectedIds = [],
                                                                   page: controlledPage,
                                                                   defaultPage = 1,
                                                                   pageSize: controlledPageSize,
                                                                   defaultPageSize = 25,
                                                                   pageSizeOptions = [10, 25, 50, 100],
                                                                   variant = "secondary",
                                                                   onSelectionChanged,
                                                                   onSelectionChangedRange,
                                                                   onElementClick,
                                                                   onPageChange,
                                                                   onPageSizeChange,
                                                                   children,
                                                                   className
                                                               }: ObjectTableProps<T>) => {
    const [internalPage, setInternalPage] = useState(defaultPage);
    const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
    const [internalSelectedIds, setInternalSelectedIds] = useState<ObjectTableId[]>(defaultSelectedIds);
    const [search, setSearchState] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const page = controlledPage ?? internalPage;
    const pageSize = controlledPageSize ?? internalPageSize;
    const selectedIds = selectionMode === "disabled" ? [] : controlledSelectedIds ?? internalSelectedIds;
    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
    const visibleColumns = useMemo(() => columns.filter((column) => column.mode !== "hidden"), [columns]);
    const {load} = dataProvider;

    useEffect(() => {
        const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
        return () => window.clearTimeout(timer);
    }, [search]);
    useEffect(() => {
        void load({page, pageSize, skip: Math.max(0, (page - 1) * pageSize), search: debouncedSearch});
    }, [load, page, pageSize, debouncedSearch]);

    const setPage = useCallback((next: number) => {
        if (dataProvider.saving) return;
        const value = Math.max(1, next);
        if (controlledPage === undefined) setInternalPage(value);
        onPageChange?.(value);
    }, [controlledPage, onPageChange, dataProvider.saving]);
    const setPageSize = useCallback((next: number) => {
        if (dataProvider.saving) return;
        const value = Math.max(1, next);
        if (controlledPageSize === undefined) setInternalPageSize(value);
        if (controlledPage === undefined) setInternalPage(1);
        onPageSizeChange?.(value);
        onPageChange?.(1);
    }, [controlledPage, controlledPageSize, onPageChange, onPageSizeChange, dataProvider.saving]);
    const setSearch = useCallback((next: string) => {
        if (dataProvider.saving) return;
        setSearchState(next);
        if (controlledPage === undefined) setInternalPage(1);
        onPageChange?.(1);
    }, [controlledPage, onPageChange, dataProvider.saving]);
    const getRowId = useCallback((item: T) => item[dataProvider.elementIdentifier] as ObjectTableId, [dataProvider.elementIdentifier]);
    const filteredRows = useMemo(() => {
        if (dataProvider.mode !== "local") return dataProvider.rows;
        const query = search.trim().toLowerCase();
        return query ? dataProvider.rows.filter((row) => visibleColumns.some((column) => String(row[column.key] ?? "").toLowerCase().includes(query))) : dataProvider.rows;
    }, [dataProvider.mode, dataProvider.rows, search, visibleColumns]);
    const totalCount = dataProvider.mode === "local" ? filteredRows.length : dataProvider.total;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    useEffect(() => {
        if (page > totalPages && totalCount > 0) setPage(totalPages);
    }, [page, setPage, totalCount, totalPages]);
    const visibleRows = useMemo(() => dataProvider.mode === "local" ? filteredRows.slice((page - 1) * pageSize, page * pageSize) : filteredRows, [dataProvider.mode, filteredRows, page, pageSize]);

    const commitSelection = useCallback((ids: ObjectTableId[]) => {
        if (controlledSelectedIds === undefined) setInternalSelectedIds(ids);
        if (selectionMode === "single") onSelectionChanged?.(ids[0] ?? null);
        if (selectionMode === "multiple") onSelectionChangedRange?.(ids);
    }, [controlledSelectedIds, onSelectionChanged, onSelectionChangedRange, selectionMode]);
    const toggleSelectionForRow = useCallback((item: T) => {
        if (selectionMode === "disabled") return;
        const id = getRowId(item);
        if (selectionMode === "single") {
            commitSelection(selectedSet.has(id) ? [] : [id]);
            return;
        }
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id); else next.add(id);
        commitSelection([...next]);
    }, [selectionMode, getRowId, selectedSet, selectedIds, commitSelection]);
    const clearSelection = useCallback(() => {
        if (selectionMode !== "disabled") commitSelection([]);
    }, [selectionMode, commitSelection]);
    const toggleAllVisible = useCallback(() => {
        if (selectionMode !== "multiple" || !visibleRows.length) return;
        const ids = visibleRows.map(getRowId);
        const next = new Set(selectedIds);
        if (ids.every((id) => selectedSet.has(id))) ids.forEach((id) => next.delete(id));
        else ids.forEach((id) => next.add(id));
        commitSelection([...next]);
    }, [selectionMode, visibleRows, getRowId, selectedIds, selectedSet, commitSelection]);
    const handleRowClick = useCallback((item: T) => {
        if (selectionMode === "disabled") onElementClick?.(getRowId(item));
        else toggleSelectionForRow(item);
    }, [selectionMode, onElementClick, getRowId, toggleSelectionForRow]);
    const retryFetch = useCallback(() => {
        void load({page, pageSize, skip: Math.max(0, (page - 1) * pageSize), search: debouncedSearch});
    }, [load, page, pageSize, debouncedSearch]);

    const value: ObjectTableContextValue<T> = {
        rows: visibleRows, columns: visibleColumns, selectionMode, selectedIds, selectedSet,
        page, pageSize, pageSizeOptions, totalCount, totalPages, loading: dataProvider.loading || dataProvider.saving,
        error: dataProvider.error, search, variant, getRowId, setPage, setPageSize, setSearch,
        clearSelection, toggleAllVisible, handleRowClick, handleCheckboxToggle: toggleSelectionForRow,
        retryFetch, dataProvider, onCellPaint, onElementChanged
    };
    return <ObjectTableContext.Provider value={value as unknown as ObjectTableContextValue}>
        <div className={clsx(styles.table, variant !== "inherit" && `variant-${variant}`, className)}>{children}</div>
    </ObjectTableContext.Provider>;
};
