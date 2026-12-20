import {useCallback, useEffect, useRef, useState} from "react";
import type {
    ObjectTableChangeHandler,
    ObjectTableId,
    ObjectTablePageRequest,
    TableDataProvider,
    TableDataProviderOptions,
    TableFieldChange,
    TableFieldSaveResult
} from "../components/ObjectTable/types";

type State<T extends Record<string, unknown>> = {
    rows: T[];
    total: number;
    loading: boolean;
    saving: boolean;
    error: string | null;
    fieldErrors: TableFieldSaveResult<T>[];
    pendingChanges: TableFieldChange<T>[];
    lockedIds: ObjectTableId[];
};

const message = (error: unknown) => error instanceof Error ? error.message : String(error);
const sameField = <T extends Record<string, unknown>>(a: { recordId: ObjectTableId; field: keyof T & string }, b: {
    recordId: ObjectTableId;
    field: keyof T & string
}) => a.recordId === b.recordId && a.field === b.field;

const validateRows = <T extends Record<string, unknown>>(rows: T[], key: keyof T & string) => {
    const ids = new Set<ObjectTableId>();
    for (const row of rows) {
        const id = row[key];
        if ((typeof id !== "string" || id.length === 0) && (typeof id !== "number" || !Number.isFinite(id))) throw new Error(`Invalid record identifier in ${key}`);
        if (ids.has(id as ObjectTableId)) throw new Error(`Duplicate record identifier: ${String(id)}`);
        ids.add(id as ObjectTableId);
    }
};

const overlay = <T extends Record<string, unknown>>(rows: T[], key: keyof T & string, changes: TableFieldChange<T>[]) => rows.map((row) => {
    const matching = changes.filter((change) => change.recordId === row[key]);
    return matching.length ? Object.assign({}, row, Object.fromEntries(matching.map((change) => [change.field, change.value]))) as T : row;
});

/** Creates an owner-managed table data controller with local, immediate, or deferred persistence. */
export const useTableDataProvider = <T extends Record<string, unknown>>(options: TableDataProviderOptions<T>): TableDataProvider<T> => {
    const optionsRef = useRef(options);
    optionsRef.current = options;
    const key = options.elementIdentifier ?? ("id" as keyof T & string);
    const [state, setState] = useState<State<T>>(() => ({
        rows: [],
        total: 0,
        loading: false,
        saving: false,
        error: null,
        fieldErrors: [],
        pendingChanges: [],
        lockedIds: []
    }));
    const stateRef = useRef(state);
    const requestRef = useRef<ObjectTablePageRequest | null>(null);
    const requestId = useRef(0);
    const dataVersion = useRef(0);
    const update = useCallback((fn: (current: State<T>) => State<T>) => {
        const next = fn(stateRef.current);
        stateRef.current = next;
        setState(next);
    }, []);

    useEffect(() => {
        if (options.mode !== "local") return;
        dataVersion.current += 1;
        try {
            const rows = options.data ?? [];
            validateRows(rows, key);
            update((current) => ({
                ...current,
                rows,
                total: rows.length,
                error: null,
                fieldErrors: [],
                pendingChanges: []
            }));
        } catch (error) {
            update((current) => ({...current, rows: [], total: 0, error: message(error)}));
        }
    }, [options.data, options.mode, key, update]);

    const loadPage = useCallback(async (request: ObjectTablePageRequest, duringSave = false) => {
        requestRef.current = request;
        if ((stateRef.current.saving && !duringSave) || optionsRef.current.mode === "local") return;
        const fetcher = optionsRef.current.onFetchPage;
        const currentId = ++requestId.current;
        if (!fetcher) {
            update((current) => ({...current, error: "onFetchPage is required", loading: false}));
            return;
        }
        update((current) => ({...current, loading: true, error: null}));
        try {
            const result = await fetcher(request);
            if (currentId !== requestId.current) return;
            if (!Array.isArray(result.items) || !Number.isFinite(result.total) || result.total < 0) throw new Error("Invalid page result");
            validateRows(result.items, key);
            update((current) => ({
                ...current,
                rows: overlay(result.items, key, current.pendingChanges),
                total: result.total,
                loading: false,
                error: null
            }));
        } catch (error) {
            if (currentId === requestId.current) update((current) => ({
                ...current,
                loading: false,
                error: message(error)
            }));
        }
    }, [key, update]);
    const load = useCallback((request: ObjectTablePageRequest) => loadPage(request), [loadPage]);

    const change = useCallback(async (record: T, field: keyof T & string, value: T[keyof T], validate?: ObjectTableChangeHandler<T>) => {
        const id = record[key] as ObjectTableId;
        const startingVersion = dataVersion.current;
        if (stateRef.current.saving || stateRef.current.loading || stateRef.current.lockedIds.includes(id)) return;
        update((current) => ({
            ...current,
            lockedIds: [...current.lockedIds, id],
            fieldErrors: current.fieldErrors.filter((entry) => !(entry.recordId === id && entry.field === field))
        }));
        try {
            const proposed = Object.is(record[field], value) ? record : {...record, [field]: value};
            const accepted = validate ? await validate(record, proposed) : proposed;
            if (accepted === undefined || startingVersion !== dataVersion.current) return;
            if (accepted[key] !== id) throw new Error("Changing the record identifier is not supported");
            const fields = new Set([...Object.keys(record), ...Object.keys(accepted)]);
            const changes = [...fields].filter((name) => name !== key && !Object.is(record[name], accepted[name])).map((name) => ({
                recordId: id,
                field: name as keyof T & string,
                value: accepted[name] as T[keyof T]
            }));
            if (!changes.length) return;
            if (optionsRef.current.mode === "local") {
                update((current) => ({
                    ...current,
                    rows: current.rows.map((row) => row[key] === id ? accepted : row),
                    fieldErrors: current.fieldErrors.filter((old) => !changes.some((entry) => sameField(old, entry)))
                }));
            } else if (optionsRef.current.mode === "deferred") {
                update((current) => ({
                    ...current,
                    rows: current.rows.map((row) => row[key] === id ? accepted : row),
                    fieldErrors: current.fieldErrors.filter((old) => !changes.some((entry) => sameField(old, entry))),
                    pendingChanges: [...current.pendingChanges.filter((old) => !changes.some((entry) => sameField(old, entry))), ...changes]
                }));
            } else {
                const save = optionsRef.current.onSaveChange;
                if (!save) throw new Error("onSaveChange is required");
                for (const entry of changes) {
                    try {
                        await save(entry);
                        update((current) => ({
                            ...current,
                            rows: current.rows.map((row) => row[key] === id ? {
                                ...row,
                                [entry.field]: entry.value
                            } : row),
                            fieldErrors: current.fieldErrors.filter((old) => !sameField(old, entry))
                        }));
                    } catch (error) {
                        update((current) => ({
                            ...current,
                            fieldErrors: [...current.fieldErrors.filter((old) => !sameField(old, entry)), {
                                recordId: id,
                                field: entry.field,
                                error: message(error)
                            }]
                        }));
                    }
                }
            }
        } catch (error) {
            update((current) => ({
                ...current,
                fieldErrors: [...current.fieldErrors.filter((entry) => !(entry.recordId === id && entry.field === field)), {
                    recordId: id,
                    field,
                    error: message(error)
                }]
            }));
        } finally {
            update((current) => ({...current, lockedIds: current.lockedIds.filter((locked) => locked !== id)}));
        }
    }, [key, update]);

    const save = useCallback(async () => {
        if (optionsRef.current.mode !== "deferred" || stateRef.current.saving || stateRef.current.lockedIds.length || !stateRef.current.pendingChanges.length) return;
        const changes = [...stateRef.current.pendingChanges];
        const saver = optionsRef.current.onSaveChanges;
        if (!saver) {
            update((current) => ({...current, error: "onSaveChanges is required"}));
            return;
        }
        update((current) => ({...current, saving: true, error: null}));
        try {
            const results = await saver(changes);
            const failed = changes.flatMap((entry) => {
                const result = results.find((item) => sameField(item, entry));
                return !result ? [{
                    recordId: entry.recordId,
                    field: entry.field,
                    error: "Missing save result"
                }] : result.error ? [result] : [];
            });
            const successful = changes.filter((entry) => !failed.some((item) => sameField(item, entry)));
            update((current) => ({
                ...current,
                pendingChanges: current.pendingChanges.filter((entry) => !successful.some((item) => sameField(item, entry))),
                fieldErrors: [...current.fieldErrors.filter((entry) => !changes.some((item) => sameField(item, entry))), ...failed]
            }));
            let request = requestRef.current;
            while (request) {
                await loadPage(request, true);
                if (requestRef.current === request) break;
                request = requestRef.current;
            }
        } catch (error) {
            update((current) => ({...current, error: message(error)}));
        } finally {
            update((current) => ({...current, saving: false}));
        }
    }, [loadPage, update]);

    return {mode: options.mode, elementIdentifier: key, ...state, load, save, change};
};
