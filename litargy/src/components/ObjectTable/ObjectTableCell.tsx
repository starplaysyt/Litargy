import {type MouseEvent, useState} from "react";
import clsx from "clsx";
import type {FloatingListOption} from "../FloatingList/FloatingList";
import {ObjectTableCellEditor} from "./ObjectTableCellEditor";
import {useObjectTableContext} from "./ObjectTableContext";
import type {ObjectTableColumn} from "./types";
import styles from "./ObjectTableCell.module.css";

type ObjectTableCellProps = {
    record: Record<string, unknown>;
    column: ObjectTableColumn<Record<string, unknown>>;
};

type EditorValue = string | number | null | undefined;

/** Renders one table cell with optional standard or custom editing. */
export const ObjectTableCell = ({record, column}: ObjectTableCellProps) => {
    const {dataProvider, onCellPaint, onElementChanged, getRowId} = useObjectTableContext();
    const id = getRowId(record);
    const disabled = dataProvider.saving || dataProvider.loading || dataProvider.lockedIds.includes(id);
    const error = dataProvider.fieldErrors.find((entry) => entry.recordId === id && entry.field === column.key)?.error;
    const [editing, setEditing] = useState(false);
    const [initial, setInitial] = useState<EditorValue>();
    const [parseError, setParseError] = useState<string>();
    const [options, setOptions] = useState<FloatingListOption[]>([]);
    const value = record[column.key];
    let display: unknown = value;
    try {
        if (column.editor?.type === "comboBox") {
            const selected = column.editor.codec ? column.editor.codec.toInput(value, record) : value;
            display = options.find((option) => option.id === selected)?.label ?? selected;
        }
    } catch {
        display = value;
    }
    const text = display === null || display === undefined || display === "" ? "—" : String(display);
    const stopClick = (event: MouseEvent) => event.stopPropagation();
    const complete = (next: unknown) => {
        if (disabled) return;
        setEditing(false);
        setParseError(undefined);
        void dataProvider.change(record, column.key, next, onElementChanged);
    };
    const start = () => {
        if (disabled) return;
        try {
            const editor = column.editor;
            let next: EditorValue;
            if (editor?.type === "number") {
                const input = editor.codec ? editor.codec.toInput(value, record) : value;
                if (input != null && (typeof input !== "number" || !Number.isFinite(input))) throw new Error("Number editor requires a number or codec");
                next = input as number | null ?? null;
            } else if (editor?.type === "comboBox") {
                const input = editor.codec ? editor.codec.toInput(value, record) : value;
                if (input != null && typeof input !== "string" && typeof input !== "number") throw new Error("ComboBox editor requires a string, number or codec");
                next = input == null ? undefined : input as string | number;
            } else {
                const input = editor?.codec ? editor.codec.toInput(value, record) : !editor && column.formatInput ? column.formatInput(value, record) : value;
                if (editor && input != null && typeof input !== "string") throw new Error("Text and date editors require a string or codec");
                next = String(input ?? "");
            }
            setInitial(next);
            setParseError(undefined);
            setEditing(true);
        } catch (caught) {
            setParseError(caught instanceof Error ? caught.message : String(caught));
        }
    };
    const content = onCellPaint
        ? onCellPaint(record, column, {onInputComplete: complete, onInputClick: stopClick, disabled, error})
        : !column.isInput ? text : editing ? (
            <ObjectTableCellEditor record={record} column={column} initial={initial}
                                   initialLabel={column.editor?.type === "comboBox" && display != null ? String(display) : undefined}
                                   disabled={disabled}
                                   onComplete={complete} onCancel={() => setEditing(false)}
                                   onError={(message) => {
                                       setEditing(false);
                                       setParseError(message);
                                   }}
                                   onOptionsLoaded={(items) => setOptions((previous) => [...previous.filter((old) => !items.some((item) => item.id === old.id)), ...items])}/>
        ) : (
            <span role="button" tabIndex={disabled ? -1 : 0} aria-disabled={disabled} className={styles.trigger}
                  onClick={(event) => {
                      stopClick(event);
                      start();
                  }}
                  onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          event.stopPropagation();
                          start();
                      }
                  }}>
        {text}
      </span>
        );
    return <div className={styles.cell} data-editing={editing || undefined}>
        {content}
        {(parseError || error) &&
            <span className={clsx(styles.error, "variant-danger")} role="alert">{parseError || error}</span>}
    </div>;
};
