import clsx from "clsx";
import {
    Children,
    Fragment,
    isValidElement,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import type {Variant} from "../../types/variant";
import {SplitHandle, type SplitHandleAppearance} from "./SplitHandle";
import {SplitPane, type SplitPaneProps} from "./SplitPane";
import styles from "./SplitPanel.module.css";

/** Orientation options for SplitPanel. */
export type SplitPanelOrientation = "horizontal" | "vertical";

/** Props for the SplitPanel resizable multi-pane layout container. */
export type SplitPanelProps = {
    children: ReactNode;
    orientation?: SplitPanelOrientation;
    sizes?: number[];
    defaultSizes?: number[];
    minSize?: number;
    handleAppearance?: SplitHandleAppearance;
    variant?: Variant;
    onResize?: (sizes: number[]) => void;
    onResizeEnd?: (sizes: number[]) => void;
    className?: string;
};

type PaneDescriptor = {
    key: string;
    content: ReactNode;
    defaultSize?: number;
    minSize: number;
    maxSize?: number;
    collapsible: boolean;
    paneClassName?: string;
};

type DragSession = {
    handleIndex: number;
    startCoord: number;
    startSizes: number[];
    availablePx: number;
};

const clamp = (value: number, min: number, max: number): number => {
    return Math.min(Math.max(value, min), max);
};

const normalizeSizes = (raw: number[], count: number): number[] => {
    if (count <= 0) {
        return [];
    }
    const sliced = Array.from({length: count}, (_, idx) => {
        const val = raw[idx];
        return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : 0;
    });
    const total = sliced.reduce((acc, val) => acc + val, 0);
    if (total <= 0) {
        return Array.from({length: count}, () => 100 / count);
    }
    return sliced.map((val) => (val / total) * 100);
};

const computeDefaultSizes = (
    descriptors: PaneDescriptor[],
    defaultSizesProp?: number[]
): number[] => {
    const count = descriptors.length;
    if (count === 0) {
        return [];
    }
    if (defaultSizesProp && defaultSizesProp.length > 0) {
        return normalizeSizes(defaultSizesProp, count);
    }

    const hasPaneDefaults = descriptors.some((item) => item.defaultSize !== undefined);
    if (!hasPaneDefaults) {
        return Array.from({length: count}, () => 100 / count);
    }

    let specifiedSum = 0;
    let unspecifiedCount = 0;
    for (const item of descriptors) {
        if (item.defaultSize !== undefined && item.defaultSize >= 0) {
            specifiedSum += item.defaultSize;
        } else {
            unspecifiedCount += 1;
        }
    }

    const remaining = Math.max(0, 100 - specifiedSum);
    const fallback = unspecifiedCount > 0 ? remaining / unspecifiedCount : 0;
    return normalizeSizes(
        descriptors.map((item) => item.defaultSize ?? fallback),
        count
    );
};

/** Arranges ordered child panels across 100% of the container with draggable resize boundaries along horizontal or vertical axes. */
export const SplitPanel = ({
                               children,
                               orientation = "horizontal",
                               sizes,
                               defaultSizes,
                               minSize = 64,
                               handleAppearance = "pill",
                               variant = "inherit",
                               onResize,
                               onResizeEnd,
                               className
                           }: SplitPanelProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const dragSessionRef = useRef<DragSession | null>(null);
    const collapsedRestoreRef = useRef<Record<number, number>>({});
    const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

    const descriptors = useMemo<PaneDescriptor[]>(() => {
        return Children.toArray(children).map((child, idx) => {
            if (isValidElement(child) && child.type === SplitPane) {
                const props = (child as ReactElement<SplitPaneProps>).props;
                return {
                    key: child.key !== null ? String(child.key) : `pane-${idx}`,
                    content: props.children,
                    defaultSize: props.defaultSize,
                    minSize: props.minSize ?? minSize,
                    maxSize: props.maxSize,
                    collapsible: Boolean(props.collapsible),
                    paneClassName: props.className
                };
            }
            return {
                key:
                    isValidElement(child) && child.key !== null
                        ? String(child.key)
                        : `pane-${idx}`,
                content: child,
                minSize,
                collapsible: false
            };
        });
    }, [children, minSize]);

    const initialDefaults = useMemo(
        () => computeDefaultSizes(descriptors, defaultSizes),
        [defaultSizes, descriptors]
    );

    const isControlled = sizes !== undefined;
    const [internalSizes, setInternalSizes] = useState<number[]>(initialDefaults);

    useEffect(() => {
        if (!isControlled) {
            setInternalSizes((prev) =>
                prev.length === descriptors.length ? prev : initialDefaults
            );
        }
    }, [descriptors.length, initialDefaults, isControlled]);

    const activeSizes = useMemo(() => {
        if (isControlled && sizes) {
            return normalizeSizes(sizes, descriptors.length);
        }
        if (internalSizes.length === descriptors.length) {
            return internalSizes;
        }
        return initialDefaults;
    }, [descriptors.length, initialDefaults, internalSizes, isControlled, sizes]);

    const commitSizes = (next: number[], final = false) => {
        if (!isControlled) {
            setInternalSizes(next);
        }
        onResize?.(next);
        if (final) {
            onResizeEnd?.(next);
        }
    };

    const getAvailablePx = (): number => {
        const el = containerRef.current;
        if (!el) {
            return 0;
        }
        const totalPx =
            orientation === "horizontal" ? el.clientWidth : el.clientHeight;
        const handleEls = Array.from(el.children).filter(
            (node) => (node as HTMLElement).getAttribute("role") === "separator"
        );
        const handlesPx = handleEls.reduce((acc, node) => {
            const rect = (node as HTMLElement).getBoundingClientRect();
            return acc + (orientation === "horizontal" ? rect.width : rect.height);
        }, 0);
        return Math.max(1, totalPx - handlesPx);
    };

    const computePairResize = (
        baseSizes: number[],
        handleIndex: number,
        deltaPct: number,
        availablePx: number
    ): number[] => {
        const leftIdx = handleIndex;
        const rightIdx = handleIndex + 1;
        const leftDesc = descriptors[leftIdx];
        const rightDesc = descriptors[rightIdx];
        if (!leftDesc || !rightDesc) {
            return baseSizes;
        }

        const pairSum = baseSizes[leftIdx] + baseSizes[rightIdx];
        let leftMinPct =
            availablePx > 0 ? (leftDesc.minSize / availablePx) * 100 : 0;
        let rightMinPct =
            availablePx > 0 ? (rightDesc.minSize / availablePx) * 100 : 0;

        if (leftMinPct + rightMinPct > pairSum) {
            const scale = pairSum / Math.max(0.0001, leftMinPct + rightMinPct);
            leftMinPct *= scale;
            rightMinPct *= scale;
        }

        const leftMaxPct =
            leftDesc.maxSize !== undefined && availablePx > 0
                ? Math.min(pairSum, (leftDesc.maxSize / availablePx) * 100)
                : pairSum;
        const rightMaxPct =
            rightDesc.maxSize !== undefined && availablePx > 0
                ? Math.min(pairSum, (rightDesc.maxSize / availablePx) * 100)
                : pairSum;

        const rawLeft = baseSizes[leftIdx] + deltaPct;

        let nextLeft: number;
        let nextRight: number;

        if (
            leftDesc.collapsible &&
            rawLeft < leftMinPct * 0.45 &&
            pairSum <= rightMaxPct
        ) {
            if (baseSizes[leftIdx] > 0.01) {
                collapsedRestoreRef.current[leftIdx] = baseSizes[leftIdx];
            }
            nextLeft = 0;
            nextRight = pairSum;
        } else if (
            rightDesc.collapsible &&
            pairSum - rawLeft < rightMinPct * 0.45 &&
            pairSum <= leftMaxPct
        ) {
            if (baseSizes[rightIdx] > 0.01) {
                collapsedRestoreRef.current[rightIdx] = baseSizes[rightIdx];
            }
            nextRight = 0;
            nextLeft = pairSum;
        } else {
            const minLeftBound = Math.max(leftMinPct, pairSum - rightMaxPct);
            const maxLeftBound = Math.min(leftMaxPct, pairSum - rightMinPct);
            nextLeft =
                minLeftBound <= maxLeftBound
                    ? clamp(rawLeft, minLeftBound, maxLeftBound)
                    : pairSum / 2;
            nextRight = pairSum - nextLeft;
        }

        const next = [...baseSizes];
        next[leftIdx] = Math.round(nextLeft * 1000) / 1000;
        next[rightIdx] = Math.round(nextRight * 1000) / 1000;
        return next;
    };

    const handleDragStart = (
        handleIndex: number,
        event: PointerEvent<HTMLDivElement>
    ) => {
        event.preventDefault();
        event.currentTarget.focus();
        event.currentTarget.setPointerCapture(event.pointerId);
        const availablePx = getAvailablePx();
        dragSessionRef.current = {
            handleIndex,
            startCoord: orientation === "horizontal" ? event.clientX : event.clientY,
            startSizes: [...activeSizes],
            availablePx
        };
        setDraggingIndex(handleIndex);
    };

    const handleDragMove = (
        handleIndex: number,
        event: PointerEvent<HTMLDivElement>
    ) => {
        const session = dragSessionRef.current;
        if (!session || session.handleIndex !== handleIndex) {
            return;
        }
        const currentCoord =
            orientation === "horizontal" ? event.clientX : event.clientY;
        const deltaPx = currentCoord - session.startCoord;
        const deltaPct =
            session.availablePx > 0 ? (deltaPx / session.availablePx) * 100 : 0;
        const next = computePairResize(
            session.startSizes,
            handleIndex,
            deltaPct,
            session.availablePx
        );
        commitSizes(next, false);
    };

    const handleDragEnd = (
        handleIndex: number,
        event: PointerEvent<HTMLDivElement>
    ) => {
        const session = dragSessionRef.current;
        if (!session || session.handleIndex !== handleIndex) {
            return;
        }
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        dragSessionRef.current = null;
        setDraggingIndex(null);
        onResizeEnd?.(activeSizes);
    };

    const handleToggleCollapse = (handleIndex: number, side: "prev" | "next") => {
        const targetIdx = side === "prev" ? handleIndex : handleIndex + 1;
        const siblingIdx = side === "prev" ? handleIndex + 1 : handleIndex;
        const targetDesc = descriptors[targetIdx];
        const siblingDesc = descriptors[siblingIdx];
        if (!targetDesc || !siblingDesc || !targetDesc.collapsible) {
            return;
        }

        const pairSum = activeSizes[targetIdx] + activeSizes[siblingIdx];
        const availablePx = getAvailablePx();
        const isCollapsed = activeSizes[targetIdx] <= 0.01;
        const next = [...activeSizes];

        if (isCollapsed) {
            const remembered =
                collapsedRestoreRef.current[targetIdx] ?? initialDefaults[targetIdx] ?? pairSum / 2;
            const minPct =
                availablePx > 0 ? (targetDesc.minSize / availablePx) * 100 : 10;
            const siblingMinPct =
                availablePx > 0 ? (siblingDesc.minSize / availablePx) * 100 : 10;
            const restored = clamp(
                remembered,
                Math.min(minPct, pairSum / 2),
                Math.max(0, pairSum - siblingMinPct)
            );
            next[targetIdx] = restored;
            next[siblingIdx] = pairSum - restored;
        } else {
            collapsedRestoreRef.current[targetIdx] = activeSizes[targetIdx];
            next[targetIdx] = 0;
            next[siblingIdx] = pairSum;
        }

        commitSizes(next, true);
    };

    return (
        <div
            ref={containerRef}
            className={clsx(
                styles.root,
                styles[`orientation-${orientation}`],
                draggingIndex !== null && styles.dragging,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {descriptors.map((pane, index) => {
                const sizePct = activeSizes[index] ?? 0;
                const isCollapsed = sizePct <= 0.01;
                const nextPane = descriptors[index + 1];

                return (
                    <Fragment key={pane.key}>
                        <div
                            aria-hidden={isCollapsed || undefined}
                            style={{
                                flex: isCollapsed ? "0 0 0px" : `${sizePct} 1 0%`
                            }}
                            className={clsx(
                                styles.pane,
                                isCollapsed && styles.paneCollapsed,
                                pane.paneClassName
                            )}
                        >
                            {pane.content}
                        </div>

                        {index < descriptors.length - 1 && nextPane && (
                            <SplitHandle
                                orientation={orientation}
                                appearance={handleAppearance}
                                valueNow={sizePct}
                                isDragging={draggingIndex === index}
                                canCollapsePrev={pane.collapsible}
                                canCollapseNext={nextPane.collapsible}
                                isPrevCollapsed={isCollapsed}
                                isNextCollapsed={(activeSizes[index + 1] ?? 0) <= 0.01}
                                onDragStart={(event) => handleDragStart(index, event)}
                                onDragMove={(event) => handleDragMove(index, event)}
                                onDragEnd={(event) => handleDragEnd(index, event)}
                                onReset={() => commitSizes(initialDefaults, true)}
                                onStep={(deltaPct) => {
                                    const availablePx = getAvailablePx();
                                    const next = computePairResize(
                                        activeSizes,
                                        index,
                                        deltaPct,
                                        availablePx
                                    );
                                    commitSizes(next, true);
                                }}
                                onToggleCollapse={(side) => handleToggleCollapse(index, side)}
                            />
                        )}
                    </Fragment>
                );
            })}
        </div>
    );
};
