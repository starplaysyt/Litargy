import {useState} from "react";
import {DataStorage} from "@litargy/data/dataStorage.ts";
import {VirtualTable, VirtualTableHeaderConfig} from "@litargy/tables/VirtualTable/VirtualTable.tsx";
import {TableRow} from "@litargy/tables/TableRow/TableRow.tsx";
import {generateLargeMock, Names} from "../dev/generateTableMock.ts";
import {Button, Stack, ToolBar} from "@litargy";
import {TableHeader} from "@litargy/tables/TableHeader/TableHeader.tsx";

export const VirtualTablePage = () => {
    const [dataList] = useState(new DataStorage<Names>(generateLargeMock(2000)));

    const [headers] = useState<VirtualTableHeaderConfig[]>([
        {
            title: "id",
            width: 100,
            hidden: true,
        },
        {
            title: "Name",
            onClick: () => dataList.updateById("1",
                {id: "1", name: "TestName", lastName: "njanskd", surname: "ajknsjdna"}
            ),
            actionComponent: (<Button text={"kajhsdkjbaksd"}></Button>),
            width: 200,
            editable: "true",
        },
        {
            title: "Second name",
            width: 200,
        },
        {
            title: "Last name",
            width: "fill",
        }
    ]);

    return (
        <Stack padding={"5"} fullWidth={true} fullHeight={true}>
            <ToolBar>
                <Button icon={"error"}></Button>
            </ToolBar>
            <VirtualTable itemHeight={25} dataStorage={dataList} bufferSize={30} headersData={headers}
                          rowFactory={(id, key, headerConfig, style) => (
                              <TableRow dataStorage={dataList} id={id} keyValue={key} key={key} style={style} headerConfiguration={headerConfig}/>)}
                          headerFactory= {(key) =>
                              (<TableHeader key={key} headers={headers}></TableHeader>)}
            />
        </Stack>
    )
}