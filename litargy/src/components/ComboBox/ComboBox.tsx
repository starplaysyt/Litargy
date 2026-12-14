import clsx from "clsx";
import { type FocusEvent, useCallback, useEffect, useRef, useState } from "react";
import { useFloating } from "../../hooks/useFloating";
import type { Variant } from "../../types/variant";
import { Button } from "../Button/Button";
import { FloatingList, type FloatingListStage } from "../FloatingList/FloatingList";
import styles from "./ComboBox.module.css";

/** Props for the ComboBox component. */
export type ComboBoxProps = {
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

const FETCH_TIMEOUT_MS = 20000;

/** Renders a text input with an attached ghost trigger button that fetches options asynchronously into a portaled FloatingList. */
export const ComboBox = ({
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
}: ComboBoxProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value !== undefined ? value : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState<FloatingListStage>("loading");
  const [values, setValues] = useState<string | string[]>([]);
  const [openSnapshot, setOpenSnapshot] = useState<string>("");

  const containerRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const timeoutRef = useRef<number | undefined>(undefined);

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== undefined) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  const closeList = useCallback(() => {
    requestIdRef.current += 1;
    clearPendingTimeout();
    setIsOpen(false);
  }, [clearPendingTimeout]);

  useEffect(() => {
    return () => {
      clearPendingTimeout();
    };
  }, [clearPendingTimeout]);

  const { floatingStyle, variantClass, renderPortal } = useFloating({
    isOpen,
    anchorRef,
    floatingRef,
    onClose: closeList
  });

  const openList = useCallback(() => {
    if (disabled || readOnly) return;

    const nextRequestId = requestIdRef.current + 1;
    requestIdRef.current = nextRequestId;
    clearPendingTimeout();

    setOpenSnapshot(currentValue);
    setStage("loading");
    setValues([]);
    setIsOpen(true);

    timeoutRef.current = window.setTimeout(() => {
      if (requestIdRef.current !== nextRequestId) return;
      requestIdRef.current += 1;
      setStage("error");
      setValues("Request timed out (20s)");
    }, FETCH_TIMEOUT_MS);

    onGetData()
      .then((result) => {
        if (requestIdRef.current !== nextRequestId) return;
        clearPendingTimeout();

        if (typeof result === "string") {
          setStage("error");
          setValues(result);
          return;
        }

        if (!Array.isArray(result) || result.length === 0) {
          setIsOpen(false);
          return;
        }

        setStage("success");
        setValues(result);
      })
      .catch((error: unknown) => {
        if (requestIdRef.current !== nextRequestId) return;
        clearPendingTimeout();
        setStage("error");
        setValues(error instanceof Error ? error.message : "Failed to load options");
      });
  }, [clearPendingTimeout, currentValue, disabled, onGetData, readOnly]);

  const handleToggle = () => {
    if (isOpen) {
      closeList();
    } else {
      openList();
    }
  };

  const handleInputChange = (next: string) => {
    if (!isInputAllowed || disabled || readOnly) return;
    if (value === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const handleSelect = (selectedValue: string) => {
    if (value === undefined) {
      setInternalValue(selectedValue);
    }
    onChange?.(selectedValue);
    closeList();
    inputRef.current?.focus();
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (
      containerRef.current?.contains(nextTarget) ||
      floatingRef.current?.contains(nextTarget)
    ) {
      return;
    }
    onLeave?.(currentValue);
  };

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      className={clsx(
        styles.wrapper,
        variant !== "inherit" && `variant-${variant}`,
        className
      )}
    >
      <div
        ref={anchorRef}
        className={clsx(
          styles.field,
          "input-control",
          !isInputAllowed && !disabled && !readOnly && styles.selectOnly,
          readOnly && styles.readOnly,
          disabled && styles.disabled
        )}
      >
        <input
          ref={inputRef}
          type="text"
          autoComplete="off"
          value={currentValue}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly || !isInputAllowed}
          onClick={() => {
            if (!isInputAllowed && !disabled && !readOnly) {
              handleToggle();
            }
          }}
          onChange={(e) => handleInputChange(e.target.value)}
          className={styles.input}
        />
        <Button
          icon="chevron-down"
          iconRotation={isOpen ? 180 : 0}
          kind="ghost"
          size="1"
          disabled={disabled || readOnly}
          onClick={handleToggle}
        />
      </div>

      {renderPortal(
        <div
          ref={floatingRef}
          style={floatingStyle}
          className={variantClass}
        >
          <FloatingList
            stage={stage}
            values={values}
            initialSelected={openSnapshot}
            onSelect={handleSelect}
          />
        </div>
      )}
    </div>
  );
};
