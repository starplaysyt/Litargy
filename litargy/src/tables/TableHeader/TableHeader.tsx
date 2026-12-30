import "./TableHeader.css"
import {VirtualTableHeaderConfig} from "@litargy/tables/VirtualTable/VirtualTable";
import clsx from "clsx";

export type TableHeaderProps = {
    headers: VirtualTableHeaderConfig[],
    sticky?: boolean | undefined,
    showId?: boolean
}

export const TableHeader = ({headers, sticky,
                            showId = true}: TableHeaderProps) => {
    return (
        <div className={clsx("tableHeader", {"sticky": sticky})}>
            {showId && <div>
                <span>№</span>
            </div>}
            {headers.map((header, index) => {
                if (header.hidden) return;
                return (
                    <div key={index} onClick={header.onClick}>
                        <span>{header.title}</span>
                        {header.actionComponent}
                    </div>)
            })}
        </div>
    )
}