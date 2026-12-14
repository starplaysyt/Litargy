import clsx from "clsx";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./ObjectTable.module.css";
import {
  ObjectTableContext,
  type ObjectTableContextValue
} from "./ObjectTableContext";
import type {
  ObjectTableColumn,
  ObjectTableId,
  ObjectTableProps
} from "./types";

const DOUBLE_CLICK_GUARD_MS = 220;
const SEARCH_DEBOUNCE_MS = 250;

const formatFallbackCaption = (key: string): string => {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
};

/** Generic data table container supporting async skip-based server pagination, client slicing, column sizing modes, and row selection/click delegates. */
export const ObjectTable = <T extends Record<string, unknown>>({
  data,
  onFetchPage,
  fields,
  captions,
  columnsMode,
  renderCell,
  selectionMode = "disabled",
  elementIdentifier = "id",
  selectedIds: controlledSelectedIds,
  defaultSelectedIds = [],
  page: controlledPage,
  defaultPage = 1,
  pageSize: controlledPageSize,
  defaultPageSize = 25,
  pageSizeOptions = [10, 25, 50, 100],
  totalItems,
  variant = "secondary",
  onSelectionChanged,
  onSelectionChangedRange,
  onElementClick,
  onElementDoubleClick,
  onPageChange,
  onPageSizeChange,
  children,
  className
}: ObjectTableProps<T>) => {
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [internalSelectedIds, setInternalSelectedIds] =
    useState<ObjectTableId[]>(defaultSelectedIds);
  const [search, setSearchState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [asyncItems, setAsyncItems] = useState<T[]>([]);
  const [asyncTotal, setAsyncTotal] = useState(0);
  const [loading, setLoading] = useState(Boolean(onFetchPage));
  const [error, setError] = useState<string | null>(null);
  const [fetchNonce, setFetchNonce] = useState(0);

  const lastKnownKeysRef = useRef<(keyof T & string)[]>([]);
  const clickTimerRef = useRef<number | undefined>(undefined);
  const requestIdRef = useRef(0);
  const onFetchPageRef = useRef(onFetchPage);
  onFetchPageRef.current = onFetchPage;

  const page = controlledPage ?? internalPage;
  const pageSize = controlledPageSize ?? internalPageSize;
  const selectedIds =
    selectionMode === "disabled"
      ? []
      : (controlledSelectedIds ?? internalSelectedIds);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current !== undefined) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const hasFetcher = Boolean(onFetchPage);

  useEffect(() => {
    if (!hasFetcher || !onFetchPageRef.current) return;

    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    setLoading(true);
    setError(null);

    const skip = Math.max(0, (page - 1) * pageSize);

    onFetchPageRef
      .current({
        page,
        pageSize,
        skip,
        search: debouncedSearch
      })
      .then((result) => {
        if (requestIdRef.current !== currentRequestId) return;
        setAsyncItems(Array.isArray(result.items) ? result.items : []);
        setAsyncTotal(Number.isFinite(result.total) ? Math.max(0, result.total) : 0);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (requestIdRef.current !== currentRequestId) return;
        setError(err instanceof Error ? err.message : "Failed to load table data");
        setLoading(false);
      });
  }, [debouncedSearch, fetchNonce, hasFetcher, page, pageSize]);

  const setPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.max(1, nextPage);
      if (controlledPage === undefined) {
        setInternalPage(clamped);
      }
      onPageChange?.(clamped);
    },
    [controlledPage, onPageChange]
  );

  const setPageSize = useCallback(
    (nextSize: number) => {
      const normalized = Math.max(1, nextSize);
      if (controlledPageSize === undefined) {
        setInternalPageSize(normalized);
      }
      if (controlledPage === undefined) {
        setInternalPage(1);
      }
      onPageSizeChange?.(normalized);
      onPageChange?.(1);
    },
    [controlledPage, controlledPageSize, onPageChange, onPageSizeChange]
  );

  const setSearch = useCallback(
    (nextSearch: string) => {
      setSearchState(nextSearch);
      if (controlledPage === undefined) {
        setInternalPage(1);
      }
      onPageChange?.(1);
    },
    [controlledPage, onPageChange]
  );

  const retryFetch = useCallback(() => {
    setFetchNonce((prev) => prev + 1);
  }, []);

  const getRowId = useCallback(
    (item: T): ObjectTableId => {
      const raw = item[elementIdentifier];
      if (typeof raw === "string" || typeof raw === "number") {
        return raw;
      }
      return String(raw ?? "");
    },
    [elementIdentifier]
  );

  const sourceList = useMemo(() => {
    if (onFetchPage) return asyncItems;
    return data ?? [];
  }, [asyncItems, data, onFetchPage]);

  const resolvedFieldKeys = useMemo<(keyof T & string)[]>(() => {
    if (fields && fields.length > 0) {
      lastKnownKeysRef.current = fields;
      return fields;
    }
    const sample = sourceList[0];
    if (sample) {
      const keys = Object.keys(sample) as (keyof T & string)[];
      lastKnownKeysRef.current = keys;
      return keys;
    }
    return lastKnownKeysRef.current;
  }, [fields, sourceList]);

  const columns = useMemo<ObjectTableColumn<T>[]>(() => {
    return resolvedFieldKeys
      .map((key, index): ObjectTableColumn<T> => ({
        key,
        caption: captions?.[index] ?? formatFallbackCaption(key),
        mode: columnsMode?.[index] ?? "default",
        render: renderCell?.[key] as ((value: T[keyof T], item: T) => ReactNode) | undefined
      }))
      .filter((col) => col.mode !== "hidden");
  }, [captions, columnsMode, renderCell, resolvedFieldKeys]);

  const filteredStaticRows = useMemo(() => {
    if (onFetchPage) return sourceList;
    const query = search.trim().toLowerCase();
    if (!query) return sourceList;

    return sourceList.filter((item) =>
      columns.some((col) => {
        const val = item[col.key];
        return val !== null && val !== undefined && String(val).toLowerCase().includes(query);
      })
    );
  }, [columns, onFetchPage, search, sourceList]);

  const totalCount = useMemo(() => {
    if (onFetchPage) return asyncTotal;
    if (totalItems !== undefined) return Math.max(0, totalItems);
    return filteredStaticRows.length;
  }, [asyncTotal, filteredStaticRows.length, onFetchPage, totalItems]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  useEffect(() => {
    if (page > totalPages && totalCount > 0) {
      setPage(totalPages);
    }
  }, [page, setPage, totalCount, totalPages]);

  const visibleRows = useMemo(() => {
    if (onFetchPage || totalItems !== undefined) {
      return sourceList;
    }
    const start = (page - 1) * pageSize;
    return filteredStaticRows.slice(start, start + pageSize);
  }, [filteredStaticRows, onFetchPage, page, pageSize, sourceList, totalItems]);

  const selectedSet = useMemo(() => new Set<ObjectTableId>(selectedIds), [selectedIds]);

  const commitSelection = useCallback(
    (nextIds: ObjectTableId[]) => {
      if (controlledSelectedIds === undefined) {
        setInternalSelectedIds(nextIds);
      }
      if (selectionMode === "single") {
        onSelectionChanged?.(nextIds[0] ?? null);
      } else if (selectionMode === "multiple") {
        onSelectionChangedRange?.(nextIds);
      }
    },
    [controlledSelectedIds, onSelectionChanged, onSelectionChangedRange, selectionMode]
  );

  const toggleSelectionForRow = useCallback(
    (item: T) => {
      if (selectionMode === "disabled") return;
      const rowId = getRowId(item);

      if (selectionMode === "single") {
        const nextIds = selectedSet.has(rowId) ? [] : [rowId];
        commitSelection(nextIds);
        return;
      }

      const nextSet = new Set(selectedIds);
      if (nextSet.has(rowId)) {
        nextSet.delete(rowId);
      } else {
        nextSet.add(rowId);
      }
      commitSelection(Array.from(nextSet));
    },
    [commitSelection, getRowId, selectedIds, selectedSet, selectionMode]
  );

  const clearSelection = useCallback(() => {
    if (selectionMode === "disabled") return;
    commitSelection([]);
  }, [commitSelection, selectionMode]);

  const toggleAllVisible = useCallback(() => {
    if (selectionMode !== "multiple" || visibleRows.length === 0) return;
    const visibleIds = visibleRows.map(getRowId);
    const allSelected = visibleIds.every((id) => selectedSet.has(id));
    const nextSet = new Set(selectedIds);

    if (allSelected) {
      for (const id of visibleIds) {
        nextSet.delete(id);
      }
    } else {
      for (const id of visibleIds) {
        nextSet.add(id);
      }
    }
    commitSelection(Array.from(nextSet));
  }, [commitSelection, getRowId, selectedIds, selectedSet, selectionMode, visibleRows]);

  const executeSingleClick = useCallback(
    (item: T) => {
      const rowId = getRowId(item);
      if (selectionMode === "disabled") {
        onElementClick?.(rowId);
      } else {
        toggleSelectionForRow(item);
      }
    },
    [getRowId, onElementClick, selectionMode, toggleSelectionForRow]
  );

  const handleRowClick = useCallback(
    (item: T) => {
      if (!onElementDoubleClick) {
        executeSingleClick(item);
        return;
      }

      if (clickTimerRef.current !== undefined) {
        window.clearTimeout(clickTimerRef.current);
      }

      clickTimerRef.current = window.setTimeout(() => {
        clickTimerRef.current = undefined;
        executeSingleClick(item);
      }, DOUBLE_CLICK_GUARD_MS);
    },
    [executeSingleClick, onElementDoubleClick]
  );

  const handleRowDoubleClick = useCallback(
    (item: T) => {
      if (!onElementDoubleClick) return;
      if (clickTimerRef.current !== undefined) {
        window.clearTimeout(clickTimerRef.current);
        clickTimerRef.current = undefined;
      }
      onElementDoubleClick(getRowId(item));
    },
    [getRowId, onElementDoubleClick]
  );

  const handleCheckboxToggle = useCallback(
    (item: T) => {
      toggleSelectionForRow(item);
    },
    [toggleSelectionForRow]
  );

  const contextValue = useMemo<ObjectTableContextValue<T>>(
    () => ({
      rows: visibleRows,
      columns,
      selectionMode,
      elementIdentifier,
      selectedIds,
      selectedSet,
      page,
      pageSize,
      pageSizeOptions,
      totalCount,
      totalPages,
      loading,
      error,
      search,
      variant,
      getRowId,
      setPage,
      setPageSize,
      setSearch,
      clearSelection,
      toggleAllVisible,
      handleRowClick,
      handleRowDoubleClick,
      handleCheckboxToggle,
      retryFetch
    }),
    [
      clearSelection,
      columns,
      elementIdentifier,
      error,
      getRowId,
      handleCheckboxToggle,
      handleRowClick,
      handleRowDoubleClick,
      loading,
      page,
      pageSize,
      pageSizeOptions,
      retryFetch,
      search,
      selectedIds,
      selectedSet,
      selectionMode,
      setPage,
      setPageSize,
      setSearch,
      toggleAllVisible,
      totalCount,
      totalPages,
      variant,
      visibleRows
    ]
  );

  return (
    <ObjectTableContext.Provider value={contextValue as ObjectTableContextValue}>
      <div
        className={clsx(
          styles.table,
          variant !== "inherit" && `variant-${variant}`,
          className
        )}
      >
        {children}
      </div>
    </ObjectTableContext.Provider>
  );
};
