import clsx from "clsx";
import {useMemo, type ReactNode} from "react";
import {useArrayDataProvider} from "../../hooks/useArrayDataProvider";
import {Button} from "../Button/Button";
import {ComboBox} from "../ComboBox/ComboBox";
import {useObjectTableContext} from "./ObjectTableContext";
import styles from "./ObjectTableFooter.module.css";
import type {ObjectTableFooterVariant} from "./types";

/** Props for the ObjectTableFooter component. */
export type ObjectTableFooterProps = {
    variant?: ObjectTableFooterVariant;
    showPageSize?: boolean;
    actions?: ReactNode;
    className?: string;
};

const pad2 = (value: number): string => String(value).padStart(2, "0");

const buildPageTokens = (current: number, total: number): Array<number | "ellipsis"> => {
    if (total <= 7) {
        return Array.from({length: total}, (_, idx) => idx + 1);
    }

    const tokens: Array<number | "ellipsis"> = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) tokens.push("ellipsis");
    for (let p = start; p <= end; p += 1) {
        tokens.push(p);
    }
    if (end < total - 1) tokens.push("ellipsis");
    tokens.push(total);

    return tokens;
};

/** Renders pagination or summary footer controls synchronized with ObjectTableContext. */
export const ObjectTableFooter = ({
                                      variant = "pagination",
                                      showPageSize = true,
                                      actions,
                                      className
                                  }: ObjectTableFooterProps) => {
    const {
        page,
        pageSize,
        pageSizeOptions,
        totalCount,
        totalPages,
        loading,
        selectionMode,
        selectedIds,
        setPage,
        setPageSize
    } = useObjectTableContext();
    const pageSizeItems = useMemo(() => pageSizeOptions.map((value) => ({value, label: String(value)})), [pageSizeOptions]);
    const pageSizeProvider = useArrayDataProvider(pageSizeItems);

    const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
    const endItem = totalCount === 0 ? 0 : Math.min(totalCount, page * pageSize);

    if (variant === "status") {
        return (
            <div className={clsx(styles.footer, className)}>
                <div className={styles.summary}>
                    <span>TOTAL</span>
                    <span className={styles.summaryHighlight}>{totalCount}</span>
                    {selectionMode !== "disabled" && (
                        <>
                            <span>· SELECTED</span>
                            <span className={styles.summaryHighlight}>{selectedIds.length}</span>
                        </>
                    )}
                </div>
                {actions && <div className={clsx(styles.controls, "variant-secondary")}>{actions}</div>}
            </div>
        );
    }

    if (variant === "simple") {
        return (
            <div className={clsx(styles.footer, className)}>
                <div className={styles.summary}>
                    <span>PAGE</span>
                    <span className={styles.summaryHighlight}>{pad2(page)}</span>
                    <span>OF</span>
                    <span className={styles.summaryHighlight}>{pad2(totalPages)}</span>
                    <span>({totalCount} TOTAL)</span>
                </div>

                <div className={clsx(styles.controls, "variant-secondary")}>
                    <Button
                        icon="chevron-down"
                        iconRotation={90}
                        text="Prev"
                        size="1"
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(page - 1)}
                    />
                    <Button
                        icon="chevron-down"
                        iconRotation={-90}
                        text="Next"
                        size="1"
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage(page + 1)}
                    />
                </div>
            </div>
        );
    }

    const pageTokens = buildPageTokens(page, totalPages);

    return (
        <div className={clsx(styles.footer, className)}>
            <div className={styles.summary}>
                <span>SHOWING</span>
                <span className={styles.summaryHighlight}>
          {totalCount === 0 ? "0" : `${startItem}–${endItem}`}
        </span>
                <span>OF</span>
                <span className={styles.summaryHighlight}>{totalCount}</span>
            </div>

            <div className={clsx(styles.controls, "variant-secondary")}>
                {showPageSize && (
                    <div className={styles.pageSizeBox}>
                        <ComboBox
                            dataProvider={pageSizeProvider}
                            getItemText={(option) => option.label}
                            disabled={loading}
                            value={String(pageSize)}
                            selectedIndex={pageSizeItems.findIndex((option) => option.value === pageSize)}
                            isInputAllowed={false}
                            onSelect={(_, option) => setPageSize(option.value)}
                        />
                    </div>
                )}

                <div className={styles.pages}>
                    <Button
                        icon="chevron-down"
                        iconRotation={90}
                        kind="ghost"
                        size="1"
                        disabled={page <= 1 || loading}
                        title="Previous page"
                        onClick={() => setPage(page - 1)}
                    />

                    {pageTokens.map((token, idx) =>
                            token === "ellipsis" ? (
                                <span key={`e-${idx}`} className={styles.ellipsis}>
                ...
              </span>
                            ) : (
                                <button
                                    key={token}
                                    type="button"
                                    disabled={loading}
                                    onClick={() => setPage(token)}
                                    className={clsx(
                                        styles.pageButton,
                                        token === page && styles.pageButtonActive
                                    )}
                                >
                                    {pad2(token)}
                                </button>
                            )
                    )}

                    <Button
                        icon="chevron-down"
                        iconRotation={-90}
                        kind="ghost"
                        size="1"
                        disabled={page >= totalPages || loading}
                        title="Next page"
                        onClick={() => setPage(page + 1)}
                    />
                </div>

                {actions}
            </div>
        </div>
    );
};
