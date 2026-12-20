import clsx from "clsx";
import {type FocusEvent, useCallback, useEffect, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {FloatingList, type FloatingListStage} from "../FloatingList/FloatingList";
import {filterOptions, findUniqueExactOption} from "../FloatingList/optionMatching";
import styles from "./ComboBox.module.css";

/** Props for the string ComboBox. */
export type StringComboBoxProps = {
    onGetData: () => Promise<string[] | string>;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    isInputAllowed?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    className?: string;
};

/** Renders an asynchronous string ComboBox. */
export const StringComboBox = ({
                                   onGetData,
                                   value,
                                   defaultValue = "",
                                   placeholder,
                                   isInputAllowed = true,
                                   variant = "inherit",
                                   disabled = false,
                                   readOnly = false,
                                   onChange,
                                   onLeave,
                                   className
                               }: StringComboBoxProps) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const currentRef = useRef(currentValue);
    currentRef.current = currentValue;
    const [isOpen, setIsOpen] = useState(false);
    const openRef = useRef(false);
    const [stage, setStage] = useState<FloatingListStage>("loading");
    const stageRef = useRef<FloatingListStage>("loading");
    const [values, setValues] = useState<string | string[]>([]);
    const optionsRef = useRef<string[]>([]);
    const [query, setQuery] = useState<string | null>(null);
    const queryRef = useRef<string | null>(null);
    const typedRef = useRef(false);
    const [openSnapshot, setOpenSnapshot] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const requestId = useRef(0);
    const timeout = useRef<number | undefined>(undefined);
    const clearTimer = useCallback(() => {
        if (timeout.current !== undefined) window.clearTimeout(timeout.current);
        timeout.current = undefined;
    }, []);
    const closeList = useCallback(() => {
        requestId.current += 1;
        clearTimer();
        openRef.current = false;
        setIsOpen(false);
    }, [clearTimer]);
    useEffect(() => () => {
        requestId.current += 1;
        clearTimer();
    }, [clearTimer]);
    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen,
        anchorRef,
        floatingRef,
        onClose: closeList
    });

    const openList = (searching: boolean) => {
        if (disabled || readOnly || openRef.current) return;
        if (!searching) {
            queryRef.current = null;
            setQuery(null);
        }
        const id = ++requestId.current;
        clearTimer();
        setOpenSnapshot(currentRef.current);
        stageRef.current = "loading";
        setStage("loading");
        setValues([]);
        openRef.current = true;
        setIsOpen(true);
        timeout.current = window.setTimeout(() => {
            if (id !== requestId.current) return;
            requestId.current += 1;
            stageRef.current = "error";
            setStage("error");
            setValues("Request timed out (20s)");
        }, 20000);
        Promise.resolve().then(onGetData).then((result) => {
            if (id !== requestId.current) return;
            clearTimer();
            if (typeof result === "string") {
                stageRef.current = "error";
                setStage("error");
                setValues(result);
                return;
            }
            optionsRef.current = result;
            stageRef.current = "success";
            setStage("success");
            setValues(result);
            if (!result.length && queryRef.current === null) closeList();
        }).catch((error: unknown) => {
            if (id !== requestId.current) return;
            clearTimer();
            stageRef.current = "error";
            setStage("error");
            setValues(error instanceof Error ? error.message : "Failed to load options");
        });
    };
    const update = (next: string) => {
        currentRef.current = next;
        if (value === undefined) setInternalValue(next);
        onChange?.(next);
    };
    const handleInputChange = (next: string) => {
        if (!isInputAllowed || disabled || readOnly) return;
        typedRef.current = true;
        queryRef.current = next;
        setQuery(next);
        update(next);
        if (!openRef.current) openList(true);
    };
    const handleSelect = (selected: string) => {
        typedRef.current = false;
        queryRef.current = null;
        setQuery(null);
        update(selected);
        closeList();
        inputRef.current?.focus();
    };
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const target = event.relatedTarget as Node | null;
        if (containerRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
        const typed = currentRef.current;
        const match = typedRef.current && stageRef.current === "success" ? findUniqueExactOption(optionsRef.current, typed) : undefined;
        const next = match ?? typed;
        if (next !== typed) update(next);
        typedRef.current = false;
        queryRef.current = null;
        setQuery(null);
        closeList();
        onLeave?.(next);
    };
    const shown = Array.isArray(values) && query !== null ? filterOptions(values, query) : values;
    return <div ref={containerRef} onBlur={handleBlur}
                className={clsx(styles.wrapper, variant !== "inherit" && `variant-${variant}`, className)}>
        <div ref={anchorRef}
             className={clsx(styles.field, "input-control", !isInputAllowed && !disabled && !readOnly && styles.selectOnly, readOnly && styles.readOnly, disabled && styles.disabled)}>
            <input ref={inputRef} type="text" role="combobox" aria-expanded={isOpen} aria-haspopup="listbox"
                   autoComplete="off" value={currentValue} placeholder={placeholder} disabled={disabled}
                   readOnly={readOnly || !isInputAllowed} className={styles.input}
                   onClick={() => {
                       if (!isInputAllowed && !disabled && !readOnly) {
                           if (openRef.current) closeList(); else openList(false);
                       }
                   }}
                   onChange={(event) => handleInputChange(event.target.value)}/>
            <Button icon="chevron-down" iconRotation={isOpen ? 180 : 0} kind="ghost" size="1"
                    disabled={disabled || readOnly} onClick={() => {
                if (openRef.current) closeList(); else openList(false);
            }}/>
        </div>
        {renderPortal(<div ref={floatingRef} style={floatingStyle} className={variantClass}>
            <FloatingList stage={stage} values={shown} initialSelected={openSnapshot} onSelect={handleSelect}
                          emptyText={query !== null ? "No matching options" : undefined}
                          {...(query !== null ? {selected: stage === "success" ? findUniqueExactOption(optionsRef.current, query) : undefined} : {})} />
        </div>)}
    </div>;
};
