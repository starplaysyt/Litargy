import clsx from "clsx";
import {type KeyboardEvent, type ReactNode, useMemo, useRef} from "react";
import type {Variant} from "../../types/variant";
import type {ControlSize} from "../Button/Button";
import styles from "./ToolBar.module.css";
import {type ToolBarAppearance, ToolBarContext, type ToolBarOrientation} from "./ToolBarContext";

/** Props for the ToolBar container component. */
export type ToolBarProps = {
    children: ReactNode;
    orientation?: ToolBarOrientation;
    appearance?: ToolBarAppearance;
    size?: ControlSize;
    wrap?: boolean;
    fullWidth?: boolean;
    sticky?: boolean;
    variant?: Variant;
    ariaLabel?: string;
    className?: string;
};

const focusableSelector =
    'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="radio"]:not(:disabled), [role="switch"]:not(:disabled)';

/** Renders a horizontal or vertical toolbar surface for grouping action buttons, toggles, and compact editor controls. */
export const ToolBar = ({
                            children,
                            orientation = "horizontal",
                            appearance = "solid",
                            size = "2",
                            wrap = false,
                            fullWidth = false,
                            sticky = false,
                            variant = "inherit",
                            ariaLabel = "Toolbar",
                            className
                        }: ToolBarProps) => {
    const rootRef = useRef<HTMLDivElement>(null);

    const contextValue = useMemo(
        () => ({orientation, appearance, size}),
        [orientation, appearance, size]
    );

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const target = event.target as HTMLElement | null;
        if (!target) {
            return;
        }

        const tag = target.tagName;
        if (
            tag === "INPUT" ||
            tag === "TEXTAREA" ||
            target.getAttribute("role") === "slider"
        ) {
            return;
        }

        const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
        const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

        if (
            event.key !== nextKey &&
            event.key !== prevKey &&
            event.key !== "Home" &&
            event.key !== "End"
        ) {
            return;
        }

        const root = rootRef.current;
        if (!root) {
            return;
        }

        const items = Array.from(root.querySelectorAll<HTMLElement>(focusableSelector));
        if (items.length === 0) {
            return;
        }

        const currentIndex = items.indexOf(target);
        if (currentIndex < 0) {
            return;
        }

        event.preventDefault();

        if (event.key === "Home") {
            items[0]?.focus();
            return;
        }
        if (event.key === "End") {
            items[items.length - 1]?.focus();
            return;
        }

        const delta = event.key === nextKey ? 1 : -1;
        const nextIndex = (currentIndex + delta + items.length) % items.length;
        items[nextIndex]?.focus();
    };

    return (
        <ToolBarContext.Provider value={contextValue}>
            <div
                ref={rootRef}
                role="toolbar"
                aria-label={ariaLabel}
                aria-orientation={orientation}
                onKeyDown={handleKeyDown}
                className={clsx(
                    styles.toolbar,
                    styles[`orientation-${orientation}`],
                    styles[`appearance-${appearance}`],
                    styles[`size-${size}`],
                    wrap && styles.wrap,
                    fullWidth && styles.fullWidth,
                    sticky && styles.sticky,
                    variant !== "inherit" && `variant-${variant}`,
                    className
                )}
            >
                {children}
            </div>
        </ToolBarContext.Provider>
    );
};
