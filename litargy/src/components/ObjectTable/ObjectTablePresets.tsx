import type {ReactNode} from "react";
import {ObjectTable} from "./ObjectTable";
import {ObjectTableBody} from "./ObjectTableBody";
import {ObjectTableFooter} from "./ObjectTableFooter";
import {ObjectTableHeader} from "./ObjectTableHeader";
import type {ObjectTableProps} from "./types";

/** Props shared by predefined ObjectTable presets. */
export type ObjectTablePresetProps<T extends Record<string, unknown>> = Omit<
    ObjectTableProps<T>,
    "children"
> & {
    title?: string;
    subtitle?: string;
    searchPlaceholder?: string;
    headerActions?: ReactNode;
    footerActions?: ReactNode;
    emptyText?: string;
    loadingText?: string;
    showPageSize?: boolean;

    showFooter?: boolean;
};

/** Predefined paginated table with optional summary header and full pagination footer. */
export const PaginatedTable = <T extends Record<string, unknown>>({
                                                                      title,
                                                                      subtitle,
                                                                      headerActions,
                                                                      footerActions,
                                                                      emptyText,
                                                                      loadingText,
                                                                      showPageSize = true,
                                                                      showFooter = true,
                                                                      ...tableProps
                                                                  }: ObjectTablePresetProps<T>) => {
    return (
        <ObjectTable<T> {...tableProps}>
            {(title || subtitle || headerActions) && (
                <ObjectTableHeader
                    variant="summary"
                    title={title}
                    subtitle={subtitle}
                    actions={headerActions}
                />
            )}
            <ObjectTableBody emptyText={emptyText} loadingText={loadingText}/>
            {showFooter && <ObjectTableFooter
                variant="pagination"
                showPageSize={showPageSize}
                actions={footerActions}
            />}
        </ObjectTable>
    );
};

/** Predefined searchable table with search toolbar header, scrollable body, and pagination footer. */
export const SearchableTable = <T extends Record<string, unknown>>({
                                                                       title,
                                                                       subtitle,
                                                                       searchPlaceholder,
                                                                       headerActions,
                                                                       footerActions,
                                                                       emptyText,
                                                                       loadingText,
                                                                       showPageSize = true,
                                                                       showFooter = true,
                                                                       ...tableProps
                                                                   }: ObjectTablePresetProps<T>) => {
    return (
        <ObjectTable<T> {...tableProps}>
            <ObjectTableHeader
                variant="search"
                title={title}
                subtitle={subtitle}
                searchPlaceholder={searchPlaceholder}
                actions={headerActions}
            />
            <ObjectTableBody emptyText={emptyText} loadingText={loadingText}/>
            {showFooter && <ObjectTableFooter
                variant="pagination"
                showPageSize={showPageSize}
                actions={footerActions}
            />}
        </ObjectTable>
    );
};

/** Predefined compact list table with optional compact header, scrollable body, and status-only footer. */
export const SimpleListTable = <T extends Record<string, unknown>>({
                                                                       title,
                                                                       headerActions,
                                                                       footerActions,
                                                                       emptyText,
                                                                       loadingText,
                                                                       showFooter = true,
                                                                       ...tableProps
                                                                   }: ObjectTablePresetProps<T>) => {
    return (
        <ObjectTable<T> {...tableProps}>
            {(title || headerActions) && (
                <ObjectTableHeader
                    variant="compact"
                    title={title}
                    actions={headerActions}
                />
            )}
            <ObjectTableBody emptyText={emptyText} loadingText={loadingText}/>
            {showFooter && <ObjectTableFooter variant="status" actions={footerActions}/>}
        </ObjectTable>
    );
};
