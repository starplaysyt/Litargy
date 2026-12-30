import {type CSSProperties, type Key, useMemo, useRef, useState, useSyncExternalStore} from "react";
import {DataStorage} from "../../data/dataStorage";
import clsx from "clsx";
import "./TableRow.css";
import {VirtualTableHeaderConfig} from "@litargy/tables/VirtualTable/VirtualTable";

export type TableRowProps<TData extends { id: string | number }> = {
    dataStorage: DataStorage<TData>
    id: TData['id'],
    keyValue: Key,
    style: CSSProperties,
    headerConfiguration?: VirtualTableHeaderConfig[] | undefined,
    className?: string,
    width?: number,
    showIndex?: boolean
}

export const TableRow = <TData extends { id: string | number; }>(
    {
        dataStorage,
        id,
        keyValue,
        style,
        className,
        headerConfiguration = undefined,
        showIndex = true,
    }: TableRowProps<TData>
) => {
    const record = useSyncExternalStore((listener) => dataStorage.subscribeRow(id, listener),
        () => dataStorage.getDataSnapshot(id));
    const [editingId, setEditingId] = useState<number | undefined>(undefined);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleCommit = useMemo(() => (id: TData['id'], fieldName: string, defaultValue: any) => {
        setEditingId(undefined);
        if (inputRef.current) {
            const newValue = inputRef.current.value;
            if (newValue != defaultValue) {
                dataStorage.updateField(id, fieldName, inputRef.current.value);
            }
        }
    }, [dataStorage])

    return (
        <div key={keyValue} style={style} className={clsx("tableRow", className)}>
            {showIndex &&
                <div>
                    <span>{id}</span>
                </div>
            }
            {Object.entries(record ? record : "nothing").map(([prop, propValue], index) => {
                const currentConfig = headerConfiguration?.at(index);
                if (currentConfig?.hidden === true) return;
                return (
                    <div onDoubleClick={(e) => {
                        e.preventDefault();
                        if (currentConfig && currentConfig.editable)
                            setEditingId(index);
                    }} key={keyValue + prop}>
                        {!editingId || editingId !== index ?
                            <span>{propValue}</span> :
                            <input defaultValue={propValue}
                                   autoFocus={true}
                                   ref={inputRef}
                                   onBlur={() => handleCommit(id, prop, propValue)}
                                   onKeyDown={(e) => {
                                       if (e.key === 'Enter') handleCommit(id, prop, propValue);
                                       if (e.key === 'Escape') setEditingId(undefined);
                                   }}/>
                        }
                    </div>)
            })}
        </div>

    )
}