import clsx from "clsx";
import {type FocusEvent, type UIEvent, useCallback, useRef, useState} from "react";
import {useFloating} from "../../hooks/useFloating";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {FloatingList, type FloatingListOption} from "../FloatingList/FloatingList";
import {useComboBoxData} from "./useComboBoxData";
import type {ComboBoxDataProvider, ComboBoxIndexedItem} from "./useComboBoxData";
import styles from "./ComboBox.module.css";
import {DataStorage} from "@litargy/data/dataStorage";

/** Props for a generic, provider-backed ComboBox. */
export type ComboBoxProps<TItem extends { id: string | number; }> = {
    dataProvider: DataStorage<TItem>;
    /** Returns the text used for both the option label and the selected input value. */
    getItemText: (item: TItem) => string;
    /** Text currently displayed by the input. This value is always a string. */
    value?: string;
    defaultValue?: string;
    /** Selected index within the currently visible result list. */
    selectedIndex?: number;
    defaultSelectedIndex?: number;
    placeholder?: string;
    isInputAllowed?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    autoFocus?: boolean;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    onSelectedIndexChange?: (selectedIndex: number | undefined) => void;
    onSelect?: (index: number, item: TItem) => void;
    className?: string;
};

export type {ComboBoxDataProvider, ComboBoxIndexedItem};

const hasOwn = (object: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(object, key);

/** Renders an input backed by a full-array or string-query paged data provider. */
export const ComboBox = <TItem extends { id: string | number; },>(props: ComboBoxProps<TItem>) => {
    const {
        dataProvider,
        getItemText,
        placeholder,
        isInputAllowed = true,
        variant = "inherit",
        disabled = false,
        readOnly = false,
        autoFocus = false,
        onChange,
        onLeave,
        onSelectedIndexChange,
        onSelect,
        className
    } = props;
    const valueControlled = hasOwn(props, "value");
    const selectedIndexControlled = hasOwn(props, "selectedIndex");
    const [internalValue, setInternalValue] = useState(props.defaultValue ?? "");
    const value = valueControlled ? props.value ?? "" : internalValue;
    const valueRef = useRef(value);
    valueRef.current = value;
    const [internalSelectedIndex, setInternalSelectedIndex] = useState<number | undefined>(props.defaultSelectedIndex);
    const selectedIndex = selectedIndexControlled ? props.selectedIndex : internalSelectedIndex;
    const [isOpen, setIsOpen] = useState(false);
    const openRef = useRef(false);
    const [query, setQuery] = useState<string | null>(null);
    const selectedQuery = useRef<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const anchorRef = useRef<HTMLDivElement>(null);
    const floatingRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const data = useComboBoxData({dataProvider, getItemText, isOpen, query});
    const closeList = useCallback(() => {
        openRef.current = false;
        setIsOpen(false);
    }, []);
    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen,
        anchorRef,
        floatingRef,
        onClose: closeList,
        maxHeightRem: 24
    });

    const updateValue = (next: string) => {
        valueRef.current = next;
        if (!valueControlled) setInternalValue(next);
        onChange?.(next);
    };
    const updateSelectedIndex = (next: number | undefined) => {
        if (!Object.is(selectedIndex, next)) onSelectedIndexChange?.(next);
        if (!selectedIndexControlled) setInternalSelectedIndex(next);
    };
    const openList = (searching: boolean) => {
        if (disabled || readOnly || openRef.current) return;
        if (!searching) setQuery(selectedQuery.current);
        openRef.current = true;
        setIsOpen(true);
    };
    const toggleList = () => {
        if (openRef.current) closeList(); else openList(false);
    };
    const handleChange = (next: string) => {
        if (!isInputAllowed || disabled || readOnly) return;
        selectedQuery.current = null;
        setQuery(next);
        updateValue(next);
        updateSelectedIndex(undefined);
        if (!openRef.current) openList(true);
    };
    const handleSelect = (option: FloatingListOption) => {
        if (typeof option.id !== "number" || !Number.isInteger(option.id)) return;
        const selected = data.items.find((entry: ComboBoxIndexedItem<TItem>) => entry.index === option.id);
        if (!selected) return;
        updateValue(selected.label);
        updateSelectedIndex(selected.index);
        onSelect?.(selected.index, selected.item);
        selectedQuery.current = query;
        closeList();
        inputRef.current?.focus();
    };
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        const target = event.relatedTarget as Node | null;
        if (containerRef.current?.contains(target) || floatingRef.current?.contains(target)) return;
        setQuery(selectedQuery.current);
        closeList();
        onLeave?.(valueRef.current);
    };
    const handleFloatingBlur = (event: FocusEvent<HTMLDivElement>) => {
        event.stopPropagation();
        handleBlur(event);
    };
    const handleListScroll = (event: UIEvent<HTMLDivElement>) => {
        const element = event.currentTarget;
        if (element.scrollHeight - element.scrollTop - element.clientHeight <= 48) data.loadMore();
    };
    const listValues: FloatingListOption[] = data.items.map(({index, label}) => ({id: index, label}));

    return <div ref={containerRef} onBlur={handleBlur}
                className={clsx(styles.wrapper, variant !== "inherit" && `variant-${variant}`, className)}>
        <div ref={anchorRef}
             className={clsx(styles.field, "input-control", !isInputAllowed && !disabled && !readOnly && styles.selectOnly, readOnly && styles.readOnly, disabled && styles.disabled)}>
            <input ref={inputRef} type="text" role="combobox" aria-expanded={isOpen} aria-haspopup="listbox"
                   autoComplete="off" autoFocus={autoFocus} value={value} placeholder={placeholder} disabled={disabled}
                   readOnly={readOnly || !isInputAllowed} className={styles.input}
                   onClick={() => {
                       if (!isInputAllowed && !disabled && !readOnly) toggleList();
                   }}
                   onChange={(event) => handleChange(event.target.value)}/>
            <Button icon="chevron-down" iconRotation={isOpen ? 180 : 0} kind="ghost" size="1"
                    disabled={disabled || readOnly} onClick={toggleList}/>
        </div>
        {renderPortal(<div ref={floatingRef} style={floatingStyle} className={variantClass} onBlur={handleFloatingBlur}>
            <FloatingList itemType="option" stage={data.stage}
                          values={data.stage === "error" ? data.errorMessage : listValues}
                          selected={selectedIndex}
                          emptyText={query !== null ? "No matching options" : "No options available"}
                          maxHeight={floatingStyle.maxHeight}
                          isLoadingMore={data.isLoadingMore}
                          loadMoreError={data.loadMoreError}
                          onScroll={handleListScroll}
                          onSelect={handleSelect}/>
        </div>)}
    </div>;
};
