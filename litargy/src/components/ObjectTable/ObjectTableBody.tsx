import clsx from "clsx";
import { Button } from "../Button/Button";
import { CheckBox } from "../CheckBox/CheckBox";
import { Icon } from "../Icon/Icon";
import { Paragraph } from "../Paragraph/Paragraph";
import styles from "./ObjectTableBody.module.css";
import { useObjectTableContext } from "./ObjectTableContext";
import type { ObjectTableColumnMode } from "./types";

/** Props for the ObjectTableBody component. */
export type ObjectTableBodyProps = {
  emptyText?: string;
  loadingText?: string;
  className?: string;
};

const getColumnTrack = (mode: ObjectTableColumnMode): { track: string; minRem: number } => {
  if (mode === "doubled") return { track: "minmax(18rem, 2fr)", minRem: 18 };
  if (mode === "fill") return { track: "minmax(24rem, 4fr)", minRem: 24 };
  return { track: "minmax(11rem, 1fr)", minRem: 11 };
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
    handleRowDoubleClick,
    handleCheckboxToggle,
    retryFetch
  } = useObjectTableContext();

  const hasSelectionColumn = selectionMode !== "disabled";

  const { gridTemplateColumns, minWidthRem } = (() => {
    const tracks: string[] = [];
    let totalMin = 0;

    if (hasSelectionColumn) {
      tracks.push("4.4rem");
      totalMin += 4.4;
    }

    for (const col of columns) {
      const spec = getColumnTrack(col.mode);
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
      <div className={styles.scrollArea}>
        <div
          className={styles.canvas}
          style={{ minWidth: minWidthRem > 0 ? `${minWidthRem}rem` : undefined }}
        >
          {columns.length > 0 && (
            <div
              className={styles.headRow}
              style={{ gridTemplateColumns }}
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
                <div key={col.key} className={styles.headCell} title={col.caption}>
                  {col.caption}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className={clsx(styles.stateBox, "variant-danger")}>
              <Icon icon="error" size="3" variant="danger" />
              <Paragraph size="base" variant="danger">
                {error}
              </Paragraph>
              <Button text="Retry" size="1" kind="primary" variant="danger" onClick={retryFetch} />
            </div>
          )}

          {!error && loading && rows.length === 0 && (
            <div className={styles.stateBox}>
              <span className={clsx(styles.spinner, "spinner-size-3")} />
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

          {!error &&
            rows.map((item) => {
              const rowId = getRowId(item);
              const isSelected = hasSelectionColumn && selectedSet.has(rowId);

              return (
                <div
                  key={String(rowId)}
                  style={{ gridTemplateColumns }}
                  onClick={() => handleRowClick(item)}
                  onDoubleClick={() => handleRowDoubleClick(item)}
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

                  {columns.map((col) => {
                    const rawValue = item[col.key];
                    const content = col.render
                      ? col.render(rawValue as never, item)
                      : rawValue === null || rawValue === undefined || rawValue === ""
                        ? "—"
                        : String(rawValue);

                    return (
                      <div key={col.key} className={styles.dataCell}>
                        {content}
                      </div>
                    );
                  })}
                </div>
              );
            })}
        </div>
      </div>

      {loading && rows.length > 0 && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingPill}>
            <span className={clsx(styles.spinner, "spinner-size-2")} />
            <Paragraph size="small">{loadingText}</Paragraph>
          </div>
        </div>
      )}
    </div>
  );
};
