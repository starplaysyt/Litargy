import {useEffect, useRef} from "react";
import clsx from "clsx";
import {Button} from "../Button/Button";
import {CheckBox} from "../CheckBox/CheckBox";
import {Icon} from "../Icon/Icon";
import {Paragraph} from "../Paragraph/Paragraph";
import styles from "./ObjectTableBody.module.css";
import {useObjectTableContext} from "./ObjectTableContext";
import {ObjectTableCell} from "./ObjectTableCell";
import type {ObjectTableColumnMode} from "./types";

/** Props for the ObjectTableBody component. */
export type ObjectTableBodyProps = {
    emptyText?: string;
    loadingText?: string;
    className?: string;
};

const getColumnTrack = (mode: ObjectTableColumnMode, picker: boolean): { track: string; minRem: number } => {
    if (mode === "doubled") return {track: "minmax(18rem, 2fr)", minRem: 18};
    if (mode === "fill") return {track: "minmax(24rem, 4fr)", minRem: 24};
    if (picker) return {track: "minmax(18rem, 1fr)", minRem: 18};
    return {track: "minmax(11rem, 1fr)", minRem: 11};
};

/** Renders the scrollable tabular grid, sticky column captions, selection checkboxes, and async loading/error/empty states. */
export const ObjectTableBody = ({
                                    emptyText = "No records found.",
                                    loadingText = "Loading records...",
                                    className
                                }: ObjectTableBodyProps) => {
    const {
        rows,
        columns,
        selectionMode,
        selectedSet,
        loading,
        error,
        getRowId,
        toggleAllVisible,
        handleRowClick,
        handleCheckboxToggle,
        onCellPaint,
        retryFetch
    } = useObjectTableContext();

    const scrollRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLDivElement>(null);
    const scaleRef = useRef(1);
    useEffect(() => {
        const area = scrollRef.current;
        const canvas = canvasRef.current;
        if (!area || !canvas) return;
        let gestureStart = 1;
        let committedScale = 1;
        let frame = 0;
        let commitTimer = 0;
        let transitionTimer = 0;
        let active = false;
        let anchorX = 0;
        let anchorY = 0;
        const applyScale = (value: number, clientX?: number, clientY?: number) => {
            if (!active) {
                const bounds = canvas.getBoundingClientRect();
                const viewport = area.getBoundingClientRect();
                anchorX = ((clientX ?? (viewport.left + viewport.width / 2)) - bounds.left) / committedScale;
                anchorY = ((clientY ?? (viewport.top + viewport.height / 2)) - bounds.top) / committedScale;
                canvas.style.transformOrigin = `${anchorX}px ${anchorY}px`;
                active = true;
            }
            scaleRef.current = Math.max(0.7, Math.min(1.5, value));
            canvas.classList.add(styles.zooming);
            window.clearTimeout(commitTimer);
            window.clearTimeout(transitionTimer);
            if (!frame) frame = window.requestAnimationFrame(() => {
                frame = 0;
                canvas.style.transform = `scale(${scaleRef.current / committedScale})`;
            });
            commitTimer = window.setTimeout(() => {
                if (frame) window.cancelAnimationFrame(frame);
                frame = 0;
                const before = canvas.getBoundingClientRect();
                const visualScale = scaleRef.current;
                const targetX = before.left + anchorX * visualScale;
                const targetY = before.top + anchorY * visualScale;
                committedScale = visualScale;
                canvas.style.zoom = String(committedScale);
                canvas.style.width = `${100 / committedScale}%`;
                canvas.style.transform = "";
                const after = canvas.getBoundingClientRect();
                area.scrollLeft += after.left + anchorX * committedScale - targetX;
                area.scrollTop += after.top + anchorY * committedScale - targetY;
                active = false;
                transitionTimer = window.setTimeout(() => canvas.classList.remove(styles.zooming), 150);
            }, 140);
        };
        const wheel = (event: WheelEvent) => {
            if (!event.ctrlKey) return;
            event.preventDefault();
            const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? area.clientHeight : 1);
            applyScale(scaleRef.current * Math.exp(-delta * 0.002), event.clientX, event.clientY);
        };
        const start = (event: Event) => {
            event.preventDefault();
            gestureStart = scaleRef.current;
        };
        const change = (event: Event) => {
            event.preventDefault();
            const gesture = event as Event & { scale?: number; clientX?: number; clientY?: number };
            if (typeof gesture.scale === "number" && Number.isFinite(gesture.scale)) applyScale(gestureStart * gesture.scale, gesture.clientX, gesture.clientY);
        };
        const end = (event: Event) => event.preventDefault();
        area.addEventListener("wheel", wheel, {passive: false});
        area.addEventListener("gesturestart", start, {passive: false});
        area.addEventListener("gesturechange", change, {passive: false});
        area.addEventListener("gestureend", end, {passive: false});
        return () => {
            if (frame) window.cancelAnimationFrame(frame);
            window.clearTimeout(commitTimer);
            window.clearTimeout(transitionTimer);
            area.removeEventListener("wheel", wheel);
            area.removeEventListener("gesturestart", start);
            area.removeEventListener("gesturechange", change);
            area.removeEventListener("gestureend", end);
        };
    }, []);

    const hasSelectionColumn = selectionMode !== "disabled";

    const {gridTemplateColumns, minWidthRem} = (() => {
        const tracks: string[] = [];
        let totalMin = 0;

        if (hasSelectionColumn) {
            tracks.push("4.4rem");
            totalMin += 4.4;
        }

        for (const col of columns) {
            const spec = getColumnTrack(col.mode ?? "default", Boolean(col.isInput && (col.editor?.type === "date" || col.editor?.type === "comboBox")));
            tracks.push(spec.track);
            totalMin += spec.minRem;
        }

        return {
            gridTemplateColumns: tracks.join(" "),
            minWidthRem: totalMin
        };
    })();

    const visibleIds = rows.map(getRowId);
    const selectedVisibleCount = visibleIds.filter((id) => selectedSet.has(id)).length;
    const allVisibleSelected =
        visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
    const someVisibleSelected =
        selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;

    return (
        <div className={clsx(styles.body, className)}>
            <div className={styles.scrollArea} ref={scrollRef}>
                <div
                    ref={canvasRef}
                    className={styles.canvas}
                    style={{minWidth: minWidthRem > 0 ? `${minWidthRem}rem` : undefined}}
                >
                    {columns.length > 0 && (
                        <div
                            className={styles.headRow}
                            style={{gridTemplateColumns}}
                        >
                            {hasSelectionColumn && (
                                <div className={styles.checkCell}>
                                    {selectionMode === "multiple" && (
                                        <CheckBox
                                            size="2"
                                            checked={allVisibleSelected}
                                            indeterminate={someVisibleSelected}
                                            disabled={rows.length === 0 || loading}
                                            ariaLabel="Toggle select all visible"
                                            onChange={toggleAllVisible}
                                        />
                                    )}
                                </div>
                            )}
                            {columns.map((col) => (
                                <div key={col.key} className={styles.headCell} title={col.caption ?? col.key}>
                                    <span className={styles.headCaption}>{col.caption ?? col.key}</span>
                                    {col.headerContent != null &&
                                        <span className={styles.headContent}>{col.headerContent}</span>}
                                </div>
                            ))}
                        </div>
                    )}

                    {error && (
                        <div className={clsx(styles.stateBox, "variant-danger")}>
                            <Icon icon="error" size="3" variant="danger"/>
                            <Paragraph size="base" variant="danger">
                                {error}
                            </Paragraph>
                            <Button text="Retry" size="1" kind="primary" variant="danger" onClick={retryFetch}/>
                        </div>
                    )}

                    {!error && loading && rows.length === 0 && (
                        <div className={styles.stateBox}>
                            <span className={clsx(styles.spinner, "spinner-size-3")}/>
                            <Paragraph size="base" dim>
                                {loadingText}
                            </Paragraph>
                        </div>
                    )}

                    {!error && !loading && rows.length === 0 && (
                        <div className={styles.stateBox}>
                            <Paragraph size="base" dim>
                                {emptyText}
                            </Paragraph>
                        </div>
                    )}

                    {rows.map((item) => {
                        const rowId = getRowId(item);
                        const isSelected = hasSelectionColumn && selectedSet.has(rowId);

                        return (
                            <div
                                key={`${typeof rowId}:${String(rowId)}`}
                                style={{gridTemplateColumns}}
                                onClick={() => handleRowClick(item)}
                                className={clsx(
                                    styles.dataRow,
                                    styles.dataRowInteractive,
                                    isSelected && styles.dataRowSelected,
                                    loading && styles.dataRowDimmed
                                )}
                            >
                                {hasSelectionColumn && (
                                    <div
                                        className={styles.checkCell}
                                        onClick={(event) => event.stopPropagation()}
                                    >
                                        <CheckBox
                                            size="2"
                                            checked={isSelected}
                                            ariaLabel={`Select row ${String(rowId)}`}
                                            onChange={() => handleCheckboxToggle(item)}
                                        />
                                    </div>
                                )}

                                {columns.map((col) => (
                                    <div key={col.key}
                                         className={clsx(styles.dataCell, hasSelectionColumn && col.isInput && !onCellPaint && styles.selectableEditorCell)}>
                                        <ObjectTableCell record={item} column={col}/>
                                        {hasSelectionColumn && col.isInput && !onCellPaint &&
                                            <button type="button" className={styles.selectionArea}
                                                    aria-label={`Select row ${String(rowId)}`} aria-pressed={isSelected}
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        handleCheckboxToggle(item);
                                                    }}/>}
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>

            {loading && rows.length > 0 && (
                <div className={styles.loadingOverlay}>
                    <div className={styles.loadingPill}>
                        <span className={clsx(styles.spinner, "spinner-size-2")}/>
                        <Paragraph size="small">{loadingText}</Paragraph>
                    </div>
                </div>
            )}
        </div>
    );
};
