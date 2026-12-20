import clsx from "clsx";
import {type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState} from "react";
import type {Variant} from "../../types/variant";
import styles from "../Input/inputBase.module.css";

/** Props for the NumberInput component. */
export type NumberInputProps = {
    value?: number | null;
    defaultValue?: number | null;
    placeholder?: string;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    min?: number;
    max?: number;
    step?: number;
    allowDecimal?: boolean;
    allowNegative?: boolean;
    autoFocus?: boolean;
    onChange?: (value: number | null) => void;
    onLeave?: (value: number | null) => void;
    className?: string;
};

const formatNumber = (value: number | null | undefined): string => {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return "";
    }
    return String(value);
};

const buildPattern = (allowDecimal: boolean, allowNegative: boolean): RegExp => {
    if (allowDecimal && allowNegative) return /^-?\d*(\.\d*)?$/;
    if (allowDecimal) return /^\d*(\.\d*)?$/;
    if (allowNegative) return /^-?\d*$/;
    return /^\d*$/;
};

const clampNumber = (num: number, min?: number, max?: number): number => {
    let result = num;
    if (min !== undefined && result < min) result = min;
    if (max !== undefined && result > max) result = max;
    return result;
};

/** Renders a numeric input supporting nullable numbers, constraints, onChange, and normalized onLeave delegates. */
export const NumberInput = ({
                                value,
                                defaultValue,
                                placeholder,
                                variant = "inherit",
                                disabled = false,
                                readOnly = false,
                                min,
                                max,
                                step = 1,
                                allowDecimal = true,
                                allowNegative = true,
                                autoFocus = false,
                                onChange,
                                onLeave,
                                className
                            }: NumberInputProps) => {
    const [draft, setDraft] = useState<string>(() => formatNumber(value ?? defaultValue));
    const isFocusedRef = useRef(false);

    useEffect(() => {
        if (value !== undefined && !isFocusedRef.current) {
            setDraft(formatNumber(value));
        }
    }, [value]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const raw = allowDecimal ? e.target.value.replace(",", ".") : e.target.value;
        const pattern = buildPattern(allowDecimal, allowNegative);
        if (!pattern.test(raw)) {
            return;
        }

        setDraft(raw);

        if (raw === "") {
            onChange?.(null);
            return;
        }

        if (raw === "-" || raw === "." || raw === "-.") {
            return;
        }

        const parsed = Number(raw);
        if (Number.isFinite(parsed)) {
            onChange?.(parsed);
        }
    };

    const handleBlur = () => {
        isFocusedRef.current = false;

        if (draft === "" || draft === "-" || draft === "." || draft === "-.") {
            if (draft !== "") {
                setDraft("");
                onChange?.(null);
            }
            onLeave?.(null);
            return;
        }

        const parsed = Number(draft);
        if (!Number.isFinite(parsed)) {
            setDraft("");
            onChange?.(null);
            onLeave?.(null);
            return;
        }

        const clamped = clampNumber(parsed, min, max);
        setDraft(String(clamped));
        if (clamped !== parsed) {
            onChange?.(clamped);
        }
        onLeave?.(clamped);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (disabled || readOnly) return;
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;

        e.preventDefault();
        const current = draft !== "" && Number.isFinite(Number(draft)) ? Number(draft) : 0;
        const delta = e.key === "ArrowUp" ? step : -step;
        let next = Number((current + delta).toFixed(10));
        if (!allowNegative && next < 0) next = 0;
        if (!allowDecimal) next = Math.trunc(next);
        next = clampNumber(next, min, max);

        setDraft(String(next));
        onChange?.(next);
    };

    return (
        <input
            type="text"
            inputMode={allowDecimal ? "decimal" : "numeric"}
            value={draft}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            autoFocus={autoFocus}
            onFocus={() => {
                isFocusedRef.current = true;
            }}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={clsx(
                styles.input,
                "input-control",
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        />
    );
};
