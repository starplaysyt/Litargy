import clsx from "clsx";
import type {KeyboardEvent, MouseEvent, PointerEvent} from "react";
import styles from "./SplitHandle.module.css";

/** Visual style preset for SplitHandle dividers. */
export type SplitHandleAppearance = "pill" | "line" | "gutter";

/** Props for the draggable SplitHandle separator between adjacent SplitPanel panes. */
export type SplitHandleProps = {
    orientation: "horizontal" | "vertical";
    appearance?: SplitHandleAppearance;
    valueNow: number;
    isDragging?: boolean;
    canCollapsePrev?: boolean;
    canCollapseNext?: boolean;
    isPrevCollapsed?: boolean;
    isNextCollapsed?: boolean;
    onDragStart: (event: PointerEvent<HTMLDivElement>) => void;
    onDragMove: (event: PointerEvent<HTMLDivElement>) => void;
    onDragEnd: (event: PointerEvent<HTMLDivElement>) => void;
    onReset: () => void;
    onStep: (deltaPercent: number) => void;
    onToggleCollapse?: (side: "prev" | "next") => void;
    className?: string;
};

/** Renders a draggable and keyboard-accessible divider handle between two panes inside SplitPanel. */
export const SplitHandle = ({
                                orientation,
                                appearance = "pill",
                                valueNow,
                                isDragging = false,
                                canCollapsePrev = false,
                                canCollapseNext = false,
                                isPrevCollapsed = false,
                                isNextCollapsed = false,
                                onDragStart,
                                onDragMove,
                                onDragEnd,
                                onReset,
                                onStep,
                                onToggleCollapse,
                                className
                            }: SplitHandleProps) => {
    const separatorAriaOrientation =
        orientation === "horizontal" ? "vertical" : "horizontal";

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = event.shiftKey ? 5 : 1;
        const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
        const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";

        if (event.key === prevKey) {
            event.preventDefault();
            onStep(-step);
            return;
        }
        if (event.key === nextKey) {
            event.preventDefault();
            onStep(step);
            return;
        }
        if (event.key === "Home") {
            event.preventDefault();
            onStep(-100);
            return;
        }
        if (event.key === "End") {
            event.preventDefault();
            onStep(100);
            return;
        }
        if (event.key === "Enter" && onToggleCollapse) {
            if (canCollapsePrev) {
                event.preventDefault();
                onToggleCollapse("prev");
            } else if (canCollapseNext) {
                event.preventDefault();
                onToggleCollapse("next");
            }
        }
    };

    const handleCollapseClick = (
        event: MouseEvent<HTMLButtonElement>,
        side: "prev" | "next"
    ) => {
        event.stopPropagation();
        onToggleCollapse?.(side);
    };

    const stopPointerPropagation = (event: PointerEvent<HTMLButtonElement>) => {
        event.stopPropagation();
    };

    return (
        <div
            role="separator"
            tabIndex={0}
            aria-orientation={separatorAriaOrientation}
            aria-label="Resize panel"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(valueNow)}
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
            onDoubleClick={onReset}
            onKeyDown={handleKeyDown}
            className={clsx(
                styles.handle,
                styles[`orientation-${orientation}`],
                styles[`appearance-${appearance}`],
                isDragging && styles.dragging,
                className
            )}
        >
            <span className={styles.line} aria-hidden="true"/>
            {appearance !== "line" && (
                <span className={styles.grip} aria-hidden="true"/>
            )}

            {(canCollapsePrev || canCollapseNext) && onToggleCollapse && (
                <div className={styles.collapseActions}>
                    {canCollapsePrev && (
                        <button
                            type="button"
                            tabIndex={-1}
                            aria-label={isPrevCollapsed ? "Expand previous pane" : "Collapse previous pane"}
                            title={isPrevCollapsed ? "Expand" : "Collapse"}
                            onPointerDown={stopPointerPropagation}
                            onClick={(event) => handleCollapseClick(event, "prev")}
                            className={styles.collapseButton}
                        >
              <span
                  className={clsx(
                      styles.chevron,
                      orientation === "horizontal"
                          ? isPrevCollapsed
                              ? styles.chevronRight
                              : styles.chevronLeft
                          : isPrevCollapsed
                              ? styles.chevronDown
                              : styles.chevronUp
                  )}
              />
                        </button>
                    )}
                    {canCollapseNext && (
                        <button
                            type="button"
                            tabIndex={-1}
                            aria-label={isNextCollapsed ? "Expand next pane" : "Collapse next pane"}
                            title={isNextCollapsed ? "Expand" : "Collapse"}
                            onPointerDown={stopPointerPropagation}
                            onClick={(event) => handleCollapseClick(event, "next")}
                            className={styles.collapseButton}
                        >
              <span
                  className={clsx(
                      styles.chevron,
                      orientation === "horizontal"
                          ? isNextCollapsed
                              ? styles.chevronLeft
                              : styles.chevronRight
                          : isNextCollapsed
                              ? styles.chevronUp
                              : styles.chevronDown
                  )}
              />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
