import clsx from "clsx";
import type {ReactNode} from "react";
import {Badge} from "../Badge/Badge";
import {Button} from "../Button/Button";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import {Paragraph} from "../Paragraph/Paragraph";
import {TextInput} from "../TextInput/TextInput";
import {useObjectTableContext} from "./ObjectTableContext";
import styles from "./ObjectTableHeader.module.css";
import type {ObjectTableHeaderVariant} from "./types";

/** Props for the ObjectTableHeader component. */
export type ObjectTableHeaderProps = {
    variant?: ObjectTableHeaderVariant;
    title?: string;
    subtitle?: string;
    searchPlaceholder?: string;
    actions?: ReactNode;
    className?: string;
};

/** Renders the optional system metadata and search/actions header bar for ObjectTable. */
export const ObjectTableHeader = ({
                                      variant = "summary",
                                      title,
                                      subtitle,
                                      searchPlaceholder = "Search records...",
                                      actions,
                                      className
                                  }: ObjectTableHeaderProps) => {
    const {
        totalCount,
        selectedIds,
        selectionMode,
        search,
        loading,
        dataProvider,
        setSearch,
        clearSelection
    } = useObjectTableContext();

    const isCompact = variant === "compact";

    return (
        <div
            className={clsx(
                styles.header,
                isCompact && styles.headerCompact,
                className
            )}
        >
            <div className={styles.infoGroup}>
                {(title || subtitle) && (
                    <div className={styles.titleBlock}>
                        {title && (
                            <HeaderLabel as="h3" size="md" bold uppercase className={styles.title}>
                                {title}
                            </HeaderLabel>
                        )}
                        {subtitle && !isCompact && (
                            <Paragraph size="small" dim>
                                {subtitle}
                            </Paragraph>
                        )}
                    </div>
                )}

                <div className={clsx(styles.statsGroup, "variant-secondary")}>
                    <Badge text={`${totalCount} total`} variant="secondary"/>
                    {selectionMode !== "disabled" && selectedIds.length > 0 && (
                        <>
                            <Badge text={`${selectedIds.length} selected`} variant="primary"/>
                            {!isCompact && (
                                <Button
                                    icon="close"
                                    text="Clear"
                                    size="1"
                                    kind="ghost"
                                    onClick={clearSelection}
                                />
                            )}
                        </>
                    )}
                    {loading && <Badge text="Syncing..." variant="info"/>}
                </div>
            </div>

            {(variant === "search" || actions) && (
                <div className={clsx(styles.controlsGroup, "variant-secondary")}>
                    {variant === "search" && (
                        <div className={styles.searchWrap}>
                            <TextInput
                                disabled={dataProvider.saving}
                                value={search}
                                onChange={setSearch}
                                placeholder={searchPlaceholder}
                            />
                        </div>
                    )}
                    {actions}
                </div>
            )}
        </div>
    );
};
