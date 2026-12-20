import clsx from "clsx";
import type {ReactNode} from "react";
import type {Variant} from "../../types/variant";
import styles from "./InputLabel.module.css";

/** Optional requirement or state tag displayed in the InputLabel header. */
export type InputLabelTag = "required" | "readonly";

/** Props for the InputLabel field wrapper component. */
export type InputLabelProps = {
    label?: string;
    tag?: InputLabelTag;
    error?: string;
    variant?: Variant;
    children: ReactNode;
    className?: string;
};

/** Wraps an input primitive with a header label, optional required/readonly tag, and validation error highlighting. */
export const InputLabel = ({
                               label,
                               tag,
                               error,
                               variant = "inherit",
                               children,
                               className
                           }: InputLabelProps) => {
    const hasError = error !== undefined && error !== "";
    const activeVariant: Variant = hasError ? "danger" : variant;
    const hasHeader = (label !== undefined && label !== "") || tag !== undefined;

    return (
        <label
            className={clsx(
                styles.wrapper,
                activeVariant !== "inherit" && `variant-${activeVariant}`,
                className
            )}
        >
            {hasHeader && (
                <span className={styles.header}>
          <span className={clsx("font-small-uppercase", styles.labelText)}>
            {label}
          </span>
                    {tag && (
                        <span
                            className={clsx(
                                "font-small",
                                tag === "required" && "variant-primary",
                                styles.tag,
                                tag === "readonly" && styles.tagReadonly
                            )}
                        >
              {tag}
            </span>
                    )}
        </span>
            )}
            {children}
            {hasError && (
                <span role="alert" className={clsx("font-small", styles.error)}>
          {error}
        </span>
            )}
        </label>
    );
};
