import clsx from "clsx";
import type {Variant} from "../../types/variant";
import styles from "../Input/inputBase.module.css";

/** Props for the TextInput component. */
export type TextInputProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    maxLength?: number;
    autoFocus?: boolean;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    className?: string;
};

/** Renders a single-line string input styled via theme control tokens and active color variant. */
export const TextInput = ({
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
                          }: TextInputProps) => {
    return (
        <input
            type="text"
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={maxLength}
            autoFocus={autoFocus}
            onChange={(e) => onChange?.(e.target.value)}
            onBlur={(e) => onLeave?.(e.target.value)}
            className={clsx(
                styles.input,
                "input-control",
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        />
    );
};
