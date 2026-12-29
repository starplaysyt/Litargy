import "./TableHeader.css"
import {VirtualTableHeaderConfig} from "@litargy/tables/VirtualTable/VirtualTable";
import clsx from "clsx";

export type TableHeaderProps = {
    headers: VirtualTableHeaderConfig[],
    sticky?: boolean | undefined
}

export const TableHeader = ({headers, sticky}: TableHeaderProps) => {
    return (
        <div className={clsx("tableHeader", {"sticky": sticky})}>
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