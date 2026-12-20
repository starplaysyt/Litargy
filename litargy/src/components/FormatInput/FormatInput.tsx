import clsx from "clsx";
import type {Variant} from "../../types/variant";
import styles from "../Input/inputBase.module.css";

/** Props for the FormatInput component. */
export type FormatInputProps = {
    pattern: RegExp;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    maxLength?: number;
    autoFocus?: boolean;
    onChange?: (value: string) => void;
    onLeave?: (value: string, isMatch: boolean) => void;
    className?: string;
};

const testPattern = (pattern: RegExp, value: string): boolean => {
    const safePattern = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
    return safePattern.test(value);
};

/** Renders a string input that validates its value against a RegExp on leave without self-tinting. */
export const FormatInput = ({
                                pattern,
                                value,
                                defaultValue,
                                placeholder,
                                variant = "inherit",
                                disabled = false,
                                readOnly = false,
                                maxLength,
                                autoFocus = false,
                                onChange,
                                onLeave,
                                className
                            }: FormatInputProps) => {
    return (
        <input
            type="text"
            autoComplete="off"
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={maxLength}
            autoFocus={autoFocus}
            onChange={(e) => onChange?.(e.target.value)}
            onBlur={(e) => {
                const nextValue = e.target.value;
                onLeave?.(nextValue, testPattern(pattern, nextValue));
            }}
            className={clsx(
                styles.input,
                "input-control",
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        />
    );
};
