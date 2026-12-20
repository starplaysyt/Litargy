import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {FloatingList, type FloatingListOption, type FloatingListStage} from "../FloatingList/FloatingList";
import {filterOptions, findUniqueExactOption} from "../FloatingList/optionMatching";
import styles from "./ComboBox.module.css";

/** Value of an identified option or a free-text entry. */
export type ComboBoxOptionValue = string | number | undefined;
/** Props for ComboBox with identified options. */
export type OptionComboBoxProps = {
    optionsMode: "objects";
    onGetData: () => Promise<FloatingListOption[] | string>;
    value?: ComboBoxOptionValue;
    defaultValue?: ComboBoxOptionValue;
    placeholder?: string;
    isInputAllowed?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    autoFocus?: boolean;
    onChange?: (value: ComboBoxOptionValue) => void;
    onLeave?: (value: ComboBoxOptionValue) => void;
    onOptionsLoaded?: (options: FloatingListOption[]) => void;
    className?: string;
};

/** Renders an asynchronous ComboBox with separate IDs and labels. */
export const OptionComboBox = (props: OptionComboBoxProps) => {
    const {
        onGetData,
        placeholder,
        isInputAllowed = true,
        variant = "inherit",
        disabled = false,
        readOnly = false,
        autoFocus = false,
        onChange,
        onLeave,
        className
    } = props;
    const controlled = Object.prototype.hasOwnProperty.call(props, "value");
    const [internal, setInternal] = useState<ComboBoxOptionValue>(props.defaultValue);
    const current = controlled ? props.value : internal;
    const currentRef = useRef(current);
    currentRef.current = current;
    const emittedRef = useRef(current);
    const [labels, setLabels] = useState<FloatingListOption[]>([]);
    const [draft, setDraft] = useState<string | null>(null);
    useEffect(() => {
        if (!Object.is(current, emittedRef.current)) {
            emittedRef.current = current;
            setDraft(null);
        }
    }, [current]);
    const [open, setOpen] = useState(false);
    const openRef = useRef(false);
    const [stage, setStage] = useState<FloatingListStage>("loading");
    const stageRef = useRef<FloatingListStage>("loading");
    const [items, setItems] = useState<FloatingListOption[] | string>([]);
    const optionsRef = useRef<FloatingListOption[]>([]);
    const [query, setQuery] = useState<string | null>(null);
    const queryRef = useRef<string | null>(null);
    const typedRef = useRef(false);
    const [snapshot, setSnapshot] = useState<ComboBoxOptionValue>();
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const requestId = useRef(0);
    const timer = useRef<number | undefined>(undefined);
    const clearTimer = useCallback(() => {
        if (timer.current !== undefined) window.clearTimeout(timer.current);
        timer.current = undefined;
    }, []);
    const close = useCallback(() => {
        requestId.current += 1;
        clearTimer();
        openRef.current = false;
        setOpen(false);
    }, [clearTimer]);
    useEffect(() => () => {
        requestId.current += 1;
        clearTimer();
    }, [clearTimer]);
    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen: open,
        anchorRef,
        floatingRef,
        onClose: close
    });
    const display = draft ?? labels.find((item) => item.id === current)?.label ?? (current === undefined ? "" : String(current));
    const update = (next: ComboBoxOptionValue) => {
        emittedRef.current = next;
        currentRef.current = next;
        if (!controlled) setInternal(next);
        onChange?.(next);
    };
    const openList = (searching: boolean) => {
        if (disabled || readOnly || openRef.current) return;
        if (!searching) {
            queryRef.current = null;
            setQuery(null);
        }
        const id = ++requestId.current;
        clearTimer();
        setSnapshot(currentRef.current);
        stageRef.current = "loading";
        setStage("loading");
        setItems([]);
        openRef.current = true;
        setOpen(true);
        timer.current = window.setTimeout(() => {
            if (id === requestId.current) {
                requestId.current += 1;
                stageRef.current = "error";
                setStage("error");
                setItems("Request timed out (20s)");
            }
        }, 20000);
        Promise.resolve().then(onGetData).then((result) => {
            if (id !== requestId.current) return;
            clearTimer();
            if (typeof result === "string") {
                stageRef.current = "error";
                setStage("error");
                setItems(result);
                return;
            }
            const keys = new Set<string>();
            for (const option of result) {
                const key = `${typeof option.id}:${String(option.id)}`;
                if (keys.has(key)) throw new Error(`Duplicate option ID: ${String(option.id)}`);
                keys.add(key);
            }
            optionsRef.current = result;
            stageRef.current = "success";
            if (!result.length && queryRef.current === null) {
                close();
                return;
            }
            props.onOptionsLoaded?.(result);
            setLabels((previous) => [...previous.filter((old) => !result.some((item) => item.id === old.id)), ...result]);
            setItems(result);
            setStage("success");
        }).catch((error: unknown) => {
            if (id !== requestId.current) return;
            clearTimer();
            stageRef.current = "error";
            setStage("error");
            setItems(error instanceof Error ? error.message : "Failed to load options");
        });
    };
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const target = event.relatedTarget as Node | null;
        if (containerRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
        const typed = currentRef.current;
        const match = typedRef.current && typeof typed === "string" && stageRef.current === "success" ? findUniqueExactOption(optionsRef.current, typed) : undefined;
        const next = match ? match.id : typed;
        if (next !== typed) update(next);
        typedRef.current = false;
        queryRef.current = null;
        setQuery(null);
        setDraft(null);
        close();
        onLeave?.(next);
    };
    const shown = Array.isArray(items) && query !== null ? filterOptions(items, query) : items;
    return <div ref={containerRef} onBlur={handleBlur}
                className={clsx(styles.wrapper, variant !== "inherit" && `variant-${variant}`, className)}>
        <div ref={anchorRef}
             className={clsx(styles.field, "input-control", !isInputAllowed && !disabled && !readOnly && styles.selectOnly, readOnly && styles.readOnly, disabled && styles.disabled)}>
            <input ref={inputRef} type="text" role="combobox" aria-expanded={open} aria-haspopup="listbox"
                   autoComplete="off" autoFocus={autoFocus} value={display} placeholder={placeholder}
                   disabled={disabled} readOnly={readOnly || !isInputAllowed} className={styles.input}
                   onClick={() => {
                       if (!isInputAllowed && !disabled && !readOnly) {
                           if (openRef.current) close(); else openList(false);
                       }
                   }}
                   onChange={(event) => {
                       const next = event.target.value;
                       typedRef.current = true;
                       queryRef.current = next;
                       setQuery(next);
                       setDraft(next);
                       update(next === "" ? undefined : next);
                       if (!openRef.current) openList(true);
                   }}/>
            <Button icon="chevron-down" iconRotation={open ? 180 : 0} kind="ghost" size="1"
                    disabled={disabled || readOnly} onClick={() => {
                if (openRef.current) close(); else openList(false);
            }}/>
        </div>
        {renderPortal(<div ref={floatingRef} style={floatingStyle} className={variantClass}>
            <FloatingList itemType="option" stage={stage} values={shown} initialSelected={snapshot}
                          emptyText={query !== null ? "No matching options" : undefined}
                          {...(query !== null ? {selected: stage === "success" ? findUniqueExactOption(optionsRef.current, query)?.id : undefined} : {})}
                          onSelect={(option) => {
                              typedRef.current = false;
                              queryRef.current = null;
                              setQuery(null);
                              setDraft(option.label);
                              update(option.id);
                              close();
                              inputRef.current?.focus();
                          }}/>
        </div>)}
    </div>;
};
