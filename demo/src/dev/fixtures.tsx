import {type ReactNode, type RefObject, useRef, useState} from "react";
import {
    ColorArea,
    ColorInputs,
    ColorSlider,
    ComboBox,
    type HsvaColor,
    type NavigationRouteNode,
    ObjectTable,
    type ObjectTableColumn,
    useArrayDataProvider,
    useTableDataProvider
} from "litargy";
import {ObjectTable as SourceObjectTable} from "../../../litargy/src/components/ObjectTable/ObjectTable";
import {useTableDataProvider as useSourceTableDataProvider} from "../../../litargy/src/hooks/useTableDataProvider";

export type PreviewRow = { id: number; name: string; role: string | number | undefined };
export const rows: PreviewRow[] = [
    {id: 1, name: "Ada", role: "engineer"},
    {id: 2, name: "Grace", role: "designer"}
];
export const columns: ObjectTableColumn<PreviewRow>[] = [
    {key: "id", caption: "ID"},
    {key: "name", caption: "Name", isInput: true, editor: {type: "text"}},
    {
        key: "role",
        caption: "Role",
        isInput: true,
        editor: {
            type: "comboBox",
            onGetData: async () => [{id: "engineer", label: "Engineer"}, {id: "designer", label: "Designer"}]
        }
    }
];
export const previewNavigationNodes: NavigationRouteNode[] = [
    {id: "home", label: "Home", to: "/", icon: "menu"},
    {id: "inputs", label: "Inputs", to: "/inputs", icon: "info"},
    {id: "navigation", label: "Navigation", to: "/navigation", icon: "menu"}
];
export const options = ["North", "South", "East", "West"];
export const selectOptions = [{value: "one", label: "One"}, {value: "two", label: "Two"}];
const previewComboItems = [
    {code: "north", name: "North"},
    {code: "south", name: "South"},
    {code: "east", name: "East"},
    {code: "west", name: "West"}
];
export const PreviewComboBox = () => {
    const dataProvider = useArrayDataProvider(previewComboItems);
    return <div style={{width: "24rem"}}><ComboBox dataProvider={dataProvider} getItemText={(item) => item.name}
                                                  defaultValue="North" placeholder="Choose a region"/></div>;
};
export const hsva: HsvaColor = {h: 45, s: 70, v: 90, a: 1};
export const noop = () => {
};

export const PreviewTable = ({children}: { children: ReactNode }) => {
    const provider = useTableDataProvider<PreviewRow>({mode: "local", data: rows});
    return <div style={{height: "32rem", width: "min(90vw, 80rem)", display: "flex"}}><ObjectTable
        dataProvider={provider} columns={columns}>{children}</ObjectTable></div>;
};

export const PreviewTableData = ({children}: {
    children: (provider: ReturnType<typeof useTableDataProvider<PreviewRow>>) => ReactNode
}) => {
    const provider = useTableDataProvider<PreviewRow>({mode: "local", data: rows});
    return <div style={{height: "32rem", width: "min(90vw, 80rem)", display: "flex"}}>{children(provider)}</div>;
};

export const PreviewSourceTable = ({children}: { children: ReactNode }) => {
    const provider = useSourceTableDataProvider<PreviewRow>({mode: "local", data: rows});
    return <div style={{width: "min(90vw, 80rem)"}}><SourceObjectTable dataProvider={provider}
                                                                       columns={columns}>{children}</SourceObjectTable>
    </div>;
};

export const PreviewInputRefs = ({children}: {
    children: (anchor: RefObject<HTMLDivElement | null>, input: RefObject<HTMLInputElement | null>, value: string, setValue: (value: string) => void) => ReactNode
}) => {
    const anchor = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [value, setValue] = useState("Ada");
    return <div style={{width: "24rem"}}>{children(anchor, input, value, setValue)}</div>;
};

export const PreviewColorArea = () => {
    const [color, setColor] = useState(hsva);
    return <div style={{width: "28rem"}}><ColorArea hue={color.h} saturation={color.s} value={color.v}
                                                    onChange={(s, v) => setColor((previous) => ({...previous, s, v}))}/>
    </div>;
};
export const PreviewColorInputs = () => {
    const [color, setColor] = useState(hsva);
    return <ColorInputs format="rgb" hsva={color} onChange={setColor}/>;
};
export const PreviewColorSlider = () => {
    const [value, setValue] = useState(45);
    return <div style={{width: "28rem"}}><ColorSlider channel="hue" value={value} max={360} onChange={setValue}/></div>;
};
