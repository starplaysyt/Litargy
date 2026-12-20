import clsx from "clsx";
import {type FocusEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import {clampDateParts, formatDate, parseDate} from "../../utils/dateTimeCodec";
import {DateCalendar} from "../DateCalendar/DateCalendar";
import {FloatingList, type FloatingListOption, type FloatingListStage} from "../FloatingList/FloatingList";
import {filterOptions, findUniqueExactOption} from "../FloatingList/optionMatching";
import {TableInput} from "./TableInput";
import type {ObjectTableColumn} from "./types";
import styles from "./ObjectTableCell.module.css";

type RecordValue = Record<string, unknown>;
type EditorValue = string | number | null | undefined;
type Props = {
    record: RecordValue;
    column: ObjectTableColumn<RecordValue>;
    initial: EditorValue;
    initialLabel?: string;
    disabled: boolean;
    onComplete: (value: unknown) => void;
    onCancel: () => void;
    onError: (message: string) => void;
    onOptionsLoaded: (options: FloatingListOption[]) => void;
};

const clampNumber = (value: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

/** Coordinates one compact table editor and its optional floating picker. */
export const ObjectTableCellEditor = ({
                                          record,
                                          column,
                                          initial,
                                          initialLabel,
                                          disabled,
                                          onComplete,
                                          onCancel,
                                          onError,
                                          onOptionsLoaded
                                      }: Props) => {
    const editor = column.editor;
    const [text, setText] = useState(initialLabel ?? (initial == null ? "" : String(initial)));
    const textRef = useRef(text);
    const selectedRef = useRef<EditorValue>(initial);
    const [open, setOpen] = useState(false);
    const openRef = useRef(false);
    const [stage, setStage] = useState<FloatingListStage>("loading");
    const stageRef = useRef<FloatingListStage>("loading");
    const [options, setOptions] = useState<FloatingListOption[] | string>([]);
    const optionsRef = useRef<FloatingListOption[]>([]);
    const [query, setQuery] = useState<string | null>(null);
    const queryRef = useRef<string | null>(null);
    const typedRef = useRef(false);
    const anchorRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const completed = useRef(false);
    const pointerInside = useRef(false);
    const requestId = useRef(0);
    const timeout = useRef<number | undefined>(undefined);
    const close = useCallback(() => {
        requestId.current += 1;
        if (timeout.current !== undefined) window.clearTimeout(timeout.current);
        timeout.current = undefined;
        openRef.current = false;
        setOpen(false);
    }, []);
    useEffect(() => () => {
        requestId.current += 1;
        if (timeout.current !== undefined) window.clearTimeout(timeout.current);
    }, []);
    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen: open, anchorRef, floatingRef, onClose: close,
        matchAnchorWidth: false, maxHeightRem: editor?.type === "date" ? 36 : 24
    });
    const setDraft = (next: string) => {
        textRef.current = next;
        setText(next);
    };
    const finish = () => {
        if (completed.current) return;
        completed.current = true;
        try {
            let value: EditorValue = textRef.current;
            if (editor?.type === "comboBox") {
                const match = typedRef.current && stageRef.current === "success" ? findUniqueExactOption(optionsRef.current, textRef.current) : undefined;
                value = match ? match.id : selectedRef.current;
            } else if (editor?.type === "number") {
                const raw = textRef.current;
                const parsed = raw && raw !== "-" && raw !== "." && raw !== "-." ? Number(raw) : NaN;
                value = Number.isFinite(parsed) ? clampNumber(parsed, editor.min, editor.max) : null;
            } else if (editor?.type === "date") {
                const raw = textRef.current.trim();
                const parsed = parseDate(raw);
                value = raw === "" ? "" : parsed ? formatDate(clampDateParts(parsed, parseDate(editor.minDate), parseDate(editor.maxDate))) : String(initial ?? "");
            }
            let result: unknown = value;
            if (editor?.type === "number" && editor.codec) result = editor.codec.fromInput(value as number | null, record);
            else if ((editor?.type === "text" || editor?.type === "date") && editor.codec) result = editor.codec.fromInput(value as string, record);
            else if (editor?.type === "comboBox" && editor.codec) result = editor.codec.fromInput(value as string | number | undefined, record);
            else if (!editor && column.parseInput) result = column.parseInput(String(value ?? ""), record);
            else if (!editor && typeof record[column.key] !== "string" && record[column.key] != null) throw new Error("A parseInput function is required for non-string values");
            onComplete(result);
        } catch (error) {
            onError(error instanceof Error ? error.message : String(error));
        }
    };
    const finishRef = useRef(finish);
    finishRef.current = finish;
    useEffect(() => {
        if (!open) return;
        const handlePointer = (event: PointerEvent) => {
            const target = event.target as Node | null;
            pointerInside.current = Boolean(floatingRef.current?.contains(target));
            if (!anchorRef.current?.contains(target) && !pointerInside.current) finishRef.current();
        };
        const handleKey = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") inputRef.current?.focus();
        };
        const clearPointer = () => {
            pointerInside.current = false;
        };
        document.addEventListener("pointerdown", handlePointer, true);
        document.addEventListener("pointerup", clearPointer, true);
        document.addEventListener("pointercancel", clearPointer, true);
        document.addEventListener("keydown", handleKey, true);
        return () => {
            document.removeEventListener("pointerdown", handlePointer, true);
            document.removeEventListener("pointerup", clearPointer, true);
            document.removeEventListener("pointercancel", clearPointer, true);
            document.removeEventListener("keydown", handleKey, true);
            pointerInside.current = false;
        };
    }, [open]);
    const beginOpen = (searching: boolean) => {
        if (disabled || openRef.current || (editor?.type !== "date" && editor?.type !== "comboBox")) return;
        if (!searching) {
            queryRef.current = null;
            setQuery(null);
        }
        openRef.current = true;
        setOpen(true);
        if (editor.type !== "comboBox") return;
        const id = ++requestId.current;
        stageRef.current = "loading";
        setStage("loading");
        setOptions([]);
        timeout.current = window.setTimeout(() => {
            if (id === requestId.current) {
                requestId.current += 1;
                stageRef.current = "error";
                setStage("error");
                setOptions("Request timed out (20s)");
            }
        }, 20000);
        Promise.resolve().then(() => editor.onGetData(record)).then((result) => {
            if (id !== requestId.current) return;
            if (timeout.current !== undefined) window.clearTimeout(timeout.current);
            timeout.current = undefined;
            if (typeof result === "string") {
                stageRef.current = "error";
                setStage("error");
                setOptions(result);
                return;
            }
            const ids = new Set<string>();
            for (const option of result) {
                const key = `${typeof option.id}:${String(option.id)}`;
                if (ids.has(key)) throw new Error(`Duplicate option ID: ${String(option.id)}`);
                ids.add(key);
            }
            optionsRef.current = result;
            stageRef.current = "success";
            if (!result.length && queryRef.current === null) {
                close();
                return;
            }
            onOptionsLoaded(result);
            const selected = result.find((option) => option.id === selectedRef.current);
            if (selected && !typedRef.current) setDraft(selected.label);
            setOptions(result);
            setStage("success");
        }).catch((error: unknown) => {
            if (id !== requestId.current) return;
            if (timeout.current !== undefined) window.clearTimeout(timeout.current);
            timeout.current = undefined;
            stageRef.current = "error";
            setStage("error");
            setOptions(error instanceof Error ? error.message : "Failed to load options");
        });
    };
    const openPicker = () => {
        if (openRef.current) close(); else beginOpen(false);
    };
    const handleChange = (raw: string) => {
        if (editor?.type === "number") {
            const next = editor.allowDecimal === false ? raw : raw.replace(",", ".");
            const decimals = editor.allowDecimal !== false;
            const negative = editor.allowNegative !== false;
            const pattern = decimals ? (negative ? /^-?\d*(\.\d*)?$/ : /^\d*(\.\d*)?$/) : (negative ? /^-?\d*$/ : /^\d*$/);
            if (!pattern.test(next)) return;
            setDraft(next);
        } else {
            setDraft(raw);
            if (editor?.type === "comboBox") {
                typedRef.current = true;
                selectedRef.current = raw === "" ? undefined : raw;
                queryRef.current = raw;
                setQuery(raw);
                if (!openRef.current) beginOpen(true);
            }
        }
    };
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const target = event.relatedTarget as Node | null;
        if (anchorRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
        if (!target && open && pointerInside.current) return;
        finish();
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            completed.current = true;
            onCancel();
        } else if (event.key === "Enter" && (!editor || editor.type === "text" || editor.type === "number")) {
            event.preventDefault();
            event.stopPropagation();
            finish();
        } else if (editor?.type === "number" && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
            event.preventDefault();
            const current = textRef.current && Number.isFinite(Number(textRef.current)) ? Number(textRef.current) : 0;
            let next = Number((current + (event.key === "ArrowUp" ? 1 : -1) * (editor.step ?? 1)).toFixed(10));
            if (editor.allowNegative === false) next = Math.max(0, next);
            if (editor.allowDecimal === false) next = Math.trunc(next);
            setDraft(String(clampNumber(next, editor.min, editor.max)));
        }
    };
    const picker = editor?.type === "date" ? "calendar" : editor?.type === "comboBox" ? "chevron-down" : undefined;
    const shownOptions = Array.isArray(options) && query !== null ? filterOptions(options, query) : options;
    return <div className={styles.editor} onClick={(event) => event.stopPropagation()}>
        <TableInput anchorRef={anchorRef} inputRef={inputRef} value={text} label={column.caption ?? column.key}
                    disabled={disabled}
                    placeholder={editor?.type === "text" || editor?.type === "comboBox" ? editor.placeholder : editor?.type === "date" ? "YYYY-MM-DD" : undefined}
                    readOnly={(editor?.type === "date" || editor?.type === "comboBox") && editor.isInputAllowed === false}
                    inputMode={editor?.type === "number" ? editor.allowDecimal === false ? "numeric" : "decimal" : "text"}
                    popupIcon={picker} popupOpen={open} onChange={handleChange} onBlur={handleBlur}
                    onKeyDown={handleKeyDown} onTogglePopup={openPicker}/>
        {renderPortal(<div ref={floatingRef} style={floatingStyle}
                           className={clsx(variantClass, editor?.type === "comboBox" && styles.comboPopup)}
                           onBlur={handleBlur} onClick={(event) => event.stopPropagation()}>
            {editor?.type === "date" &&
                <DateCalendar value={text} minDate={editor.minDate} maxDate={editor.maxDate} onSelect={(value) => {
                    setDraft(value);
                    close();
                    inputRef.current?.focus();
                }}/>}
            {editor?.type === "comboBox" && <FloatingList itemType="option" stage={stage} values={shownOptions}
                                                          maxHeight={floatingStyle.maxHeight}
                                                          initialSelected={selectedRef.current ?? undefined}
                                                          emptyText={query !== null ? "No matching options" : undefined}
                                                          {...(query !== null ? {selected: stage === "success" ? findUniqueExactOption(optionsRef.current, query)?.id : undefined} : {})}
                                                          onSelect={(option) => {
                                                              typedRef.current = false;
                                                              queryRef.current = null;
                                                              setQuery(null);
                                                              selectedRef.current = option.id;
                                                              setDraft(option.label);
                                                              close();
                                                              inputRef.current?.focus();
                                                          }}/>}
        </div>)}
    </div>;
};
