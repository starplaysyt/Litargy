import clsx from "clsx";
import { useState } from "react";
import type { Variant } from "../../types/variant";
import { Icon } from "../Icon/Icon";
import styles from "./FloatingList.module.css";

/** Lifecycle stage controlling FloatingList rendering mode. */
export type FloatingListStage = "loading" | "error" | "success";

/** Props for the FloatingList component. */
export type FloatingListProps = {
  stage: FloatingListStage;
  values: string | string[];
  initialSelected?: string;
  onSelect?: (value: string) => void;
  variant?: Variant;
  className?: string;
};

/** Renders a floating dropdown list supporting loading, error, and selectable string items without resetting selection on parent updates. */
export const FloatingList = ({
  stage,
  values,
  initialSelected,
  onSelect,
  variant = "inherit",
  className
}: FloatingListProps) => {
  const [selected, setSelected] = useState<string | undefined>(initialSelected);

  if (stage === "success" && (!Array.isArray(values) || values.length === 0)) {
    return null;
  }

  return (
    <div
      role="listbox"
      className={clsx(
        styles.list,
        variant !== "inherit" && `variant-${variant}`,
        className
      )}
    >
      {stage === "loading" && (
        <div className={styles.stateBox}>
          <span aria-label="Loading" className={clsx(styles.spinner, "spinner-size-2")} />
        </div>
      )}

      {stage === "error" && (
        <div role="alert" className={clsx("variant-danger", "font-small", styles.errorBox)}>
          <Icon icon="error" size="1" />
          <span>{typeof values === "string" ? values : values[0] ?? "Failed to load options"}</span>
        </div>
      )}

      {stage === "success" &&
        Array.isArray(values) &&
        values.map((item) => {
          const isSelected = item === selected;
          return (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={clsx("font-base", styles.item, isSelected && styles.itemSelected)}
              onClick={() => {
                setSelected(item);
                onSelect?.(item);
              }}
            >
              <span>{item}</span>
              {isSelected && <Icon icon="check" size="1" />}
            </button>
          );
        })}
    </div>
  );
};
