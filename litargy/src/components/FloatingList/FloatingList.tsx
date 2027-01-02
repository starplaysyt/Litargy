import clsx from "clsx";
import {type CSSProperties, type UIEventHandler, useState} from "react";
import type {Variant} from "../../types/variant";
import {Icon} from "../Icon/Icon";
import styles from "./FloatingList.module.css";

/** Lifecycle stage controlling FloatingList rendering mode. */
export type FloatingListStage = "loading" | "error" | "success";
/** An option with an independent identifier and display label. */
export type FloatingListOption = { id: string | number; label: string };

type SharedProps = {
    stage: FloatingListStage;
    variant?: Variant;
    className?: string;
    emptyText?: string;
    selected?: string | number;
    maxHeight?: CSSProperties["maxHeight"];
    isLoadingMore?: boolean;
    loadMoreError?: string;
    onScroll?: UIEventHandler<HTMLDivElement>;
};
/** Props for string or identified-option floating lists. */
export type FloatingListProps = SharedProps & (
    | { itemType?: "string"; values: string | string[]; initialSelected?: string; onSelect?: (value: string) => void }
    | {
    itemType: "option";
    values: string | FloatingListOption[];
    initialSelected?: string | number;
    onSelect?: (value: FloatingListOption) => void
}
    );

/** Renders a scrollable floating list of strings or identified options. */
export const FloatingList = (props: FloatingListProps) => {
    const {stage, values, variant = "inherit", className, emptyText} = props;
    const [selected, setSelected] = useState<string | number | undefined>(props.initialSelected);
    const activeSelection = Object.prototype.hasOwnProperty.call(props, "selected") ? props.selected : selected;
    const style = props.maxHeight === undefined ? undefined : {maxHeight: props.maxHeight};
    if (stage === "success" && (!Array.isArray(values) || values.length === 0) && !emptyText) return null;
    return (
        <div role="listbox" className={clsx(styles.list, variant !== "inherit" && `variant-${variant}`, className)}
             style={style} onScroll={props.onScroll}>
            {stage === "loading" && <div className={styles.stateBox}><span aria-label="Loading"
                                                                           className={clsx(styles.spinner, "spinner-size-2")}/>
            </div>}
            {stage === "error" && <div role="alert" className={clsx("variant-danger", "font-small", styles.errorBox)}>
                <Icon icon="error"
                      size="1"/><span>{typeof values === "string" ? values : typeof values[0] === "string" ? values[0] : "Failed to load options"}</span>
            </div>}
            {stage === "success" && Array.isArray(values) && values.length === 0 && emptyText &&
                <div className={clsx(styles.stateBox, "font-small")}>{emptyText}</div>}
            {stage === "success" && Array.isArray(values) && values.map((item) => {
                const id = typeof item === "string" ? item : item.id;
                const label = typeof item === "string" ? item : item.label;
                const isSelected = id === activeSelection;
                return <button key={`${typeof id}:${String(id)}`} type="button" role="option" aria-selected={isSelected}
                               className={clsx("font-base", styles.item, isSelected && styles.itemSelected)}
                               onClick={() => {
                                   setSelected(id);
                                   if (props.itemType === "option" && typeof item !== "string") props.onSelect?.(item);
                                   else if (props.itemType !== "option" && typeof item === "string") props.onSelect?.(item);
                               }}>
                    <span>{label}</span>{isSelected && <Icon icon="check" size="1"/>}
                </button>;
            })}
            {stage === "success" && props.isLoadingMore &&
                <div className={styles.stateBox}><span aria-label="Loading more"
                                                       className={clsx(styles.spinner, "spinner-size-2")}/></div>}
            {stage === "success" && props.loadMoreError &&
                <div role="alert" className={clsx("variant-danger", "font-small", styles.errorBox)}>
                    <Icon icon="error" size="1"/><span>{props.loadMoreError}</span>
                </div>}
        </div>
    );
};
