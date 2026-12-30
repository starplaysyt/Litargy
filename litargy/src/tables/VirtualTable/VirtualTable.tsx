import {DataStorage} from "@litargy/data/dataStorage";
import {type CSSProperties, Key, type ReactNode, useMemo, useRef, useSyncExternalStore} from "react";
import {useVirtualizer} from "@litargy/hooks/useVirtualizer"
import clsx from "clsx";
import "./VirtualTable.css"

const calculateWidth = (includeIndex: boolean, headers: VirtualTableHeaderConfig[] | undefined) => {
    if (!headers) return includeIndex ? "3.5rem 20rem" : "20rem";

    return (includeIndex ? "3.5rem " : "") + headers.map((header) => {
        if (header.hidden) return "";
        const width = header.width;
        if (width == "fill") return "auto";

        return `${width / 10}rem`;
    }).join(' ');
}

export type VirtualTableHeaderConfig = {
    title: string,
    editable?: string | undefined
    onClick?: () => void,
    actionComponent?: ReactNode,
    width: number | "fill",
    hidden?: boolean,
}

export type VirtualTableProps<TData extends { id: string | number; }> = {
    dataStorage: DataStorage<TData>,
    rowFactory: (
        id: TData['id'],
        key: number,
        headerConfig: VirtualTableHeaderConfig[] | undefined,
        showIndex: boolean,
        style: CSSProperties,
    ) => ReactNode,
    headerFactory?: (key: Key, headerConfig: VirtualTableHeaderConfig[] | undefined) => ReactNode,
    bufferSize?: number,
    className?: string,
    itemHeight?: number,
    headersData?: VirtualTableHeaderConfig[] | undefined,
    showIndex?: boolean,
}

export const VirtualTable = <TData extends { id: string | number; }>(
    {
        dataStorage,
        rowFactory,
        headerFactory,
        itemHeight = 40,
        className,
        bufferSize = 10,
        headersData,
        showIndex = true
    }: VirtualTableProps<TData>,
) => {
    const headersStyle = useMemo(() => calculateWidth(showIndex, headersData), [headersData])
    const rowIds = useSyncExternalStore(dataStorage.subscribeGlobal, dataStorage.getIdsSnapshot);
    const dataCount = rowIds.length;
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const {sliceStart, sliceEnd} = useVirtualizer(dataCount, itemHeight, viewportRef, bufferSize);

    return (
        <div
            ref={viewportRef}
            style={{'--row-template': headersStyle} as CSSProperties}
            className={clsx("virtualTable", className)}
        >
            {headerFactory && headerFactory("header", headersData)}
            <div
                className={"virtualContainer"}
                style={{
                    height: dataCount * itemHeight,
                }}
            >
                <div>
                    {rowIds
                        .slice(sliceStart, sliceEnd)
                        .map((id, index) => (rowFactory(id, sliceStart + index,
                            headersData ? headersData : undefined,
                            showIndex,
                            {
                                transform: `translateY(${(index + sliceStart) * itemHeight}px)`,
                                height: itemHeight
                            })))}
                </div>
            </div>
        </div>
    );
}