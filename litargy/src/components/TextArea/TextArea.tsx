import clsx from "clsx";
import {type ChangeEvent, type CSSProperties, useCallback, useEffect, useRef, useState} from "react";
import type {Variant} from "../../types/variant";
import inputStyles from "../Input/inputBase.module.css";
import styles from "./TextArea.module.css";

/** Allowed CSS resize behavior for TextArea. */
export type TextAreaResize = "none" | "vertical" | "horizontal" | "both";

/** Props for the TextArea multiline input component. */
export type TextAreaProps = {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    rows?: number;
    minRows?: number;
    maxRows?: number;
    autoGrow?: boolean;
    resize?: TextAreaResize;
    showCount?: boolean;
    maxLength?: number;
    autoFocus?: boolean;
    spellCheck?: boolean;
    wrap?: "soft" | "hard" | "off";
    id?: string;
    name?: string;
    ariaLabel?: string;
    onChange?: (value: string) => void;
    onLeave?: (value: string) => void;
    className?: string;
};

/** Renders a multiline text input matching Litargy input styling with optional auto-grow, resize control, and character counter. */
export const TextArea = ({
                             value,
                             defaultValue,
                             placeholder,
                             variant = "inherit",
                             disabled = false,
                             readOnly = false,
                             rows = 4,
                             minRows,
                             maxRows,
                             autoGrow = false,
                             resize,
                             showCount = false,
                             maxLength,
                             autoFocus = false,
                             spellCheck,
                             wrap,
                             id,
                             name,
                             ariaLabel,
                             onChange,
                             onLeave,
                             className
                         }: TextAreaProps) => {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const currentValue = isControlled ? value : internalValue;
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const effectiveResize: TextAreaResize = resize ?? (autoGrow ? "none" : "vertical");
    const effectiveMinRows = minRows ?? rows;

    const syncHeight = useCallback(() => {
        const el = textareaRef.current;
        if (!el || !autoGrow) {
            return;
        }
        el.style.height = "auto";
        const computed = window.getComputedStyle(el);
        const lineHeight = Number.parseFloat(computed.lineHeight) || 18;
        const paddingTop = Number.parseFloat(computed.paddingTop) || 0;
        const paddingBottom = Number.parseFloat(computed.paddingBottom) || 0;
        const borderTop = Number.parseFloat(computed.borderTopWidth) || 0;
        const borderBottom = Number.parseFloat(computed.borderBottomWidth) || 0;
        const chrome = paddingTop + paddingBottom + borderTop + borderBottom;

        const minHeight = effectiveMinRows * lineHeight + chrome;
        const maxHeight =
            maxRows !== undefined ? maxRows * lineHeight + chrome : Number.POSITIVE_INFINITY;
        const targetHeight = Math.min(Math.max(el.scrollHeight + borderTop + borderBottom, minHeight), maxHeight);
        el.style.height = `${targetHeight}px`;
        el.style.overflowY = el.scrollHeight + borderTop + borderBottom > maxHeight ? "auto" : "hidden";
    }, [autoGrow, effectiveMinRows, maxRows]);

    useEffect(() => {
        syncHeight();
    }, [currentValue, syncHeight]);

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
        const next = event.target.value;
        if (!isControlled) {
            setInternalValue(next);
        }
        onChange?.(next);
    };

    const areaStyle: CSSProperties = {
        resize: effectiveResize,
        minHeight:
            minRows !== undefined ? `calc(${minRows} * 1.8rem + var(--space-4) + 0.2rem)` : undefined,
        maxHeight:
            maxRows !== undefined ? `calc(${maxRows} * 1.8rem + var(--space-4) + 0.2rem)` : undefined
    };

    const countText =
        maxLength !== undefined
            ? `${currentValue.length} / ${maxLength}`
            : String(currentValue.length);

    const isNearLimit = maxLength !== undefined && currentValue.length >= maxLength;

    return (
        <div
            className={clsx(
                styles.wrapper,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
      <textarea
          ref={textareaRef}
          id={id}
          name={name}
          value={isControlled ? value : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          rows={effectiveMinRows}
          maxLength={maxLength}
          autoFocus={autoFocus}
          spellCheck={spellCheck}
          wrap={wrap}
          aria-label={ariaLabel}
          style={areaStyle}
          onChange={handleChange}
          onBlur={(event) => onLeave?.(event.target.value)}
          className={clsx(inputStyles.input, styles.textarea)}
      />
            {showCount && (
                <div className={styles.footer}>
          <span
              className={clsx(
                  "font-small",
                  styles.counter,
                  isNearLimit && styles.counterLimit
              )}
          >
            {countText}
          </span>
                </div>
            )}
        </div>
    );
};
