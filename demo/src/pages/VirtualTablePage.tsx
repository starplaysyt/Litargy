import {RefObject, useState} from "react";
import {DataStorage} from "@litargy/data/dataStorage.ts";
import {VirtualTable, VirtualTableHeaderConfig} from "@litargy/tables/VirtualTable/VirtualTable.tsx";
import {TableRow} from "@litargy/tables/TableRow/TableRow.tsx";
import {generateLargeMock, Names} from "../dev/generateTableMock.ts";
import {Button, Divider, Panel, Paragraph, Stack} from "@litargy";
import {TableHeader} from "@litargy/tables/TableHeader/TableHeader.tsx";
import {CustomFloatingPanel} from "@/internal/CustomFloatingPanel.tsx";
import {MassUpdateModal} from "@/internal/MassUpdateModal.tsx";

export const VirtualTablePage = () => {
    const [dataList] = useState(new DataStorage<Names>(generateLargeMock(2000)));
    const [floatingOpenId, setFloatingOpenId] = useState<number | undefined>(undefined);
    const [floatingPanelRef, setFloatingPanelRef] = useState<RefObject<HTMLElement | null>>();

    const [isMassUpdateOpen, setIsMassUpdateOpen] = useState<boolean>(false);

    const actionComponentOnClick = (id: number) => {
        setFloatingOpenId((value) => !value ? id : undefined);
    }

    const buttonRefObtainer = (element: RefObject<HTMLElement | null>) => {
        setFloatingPanelRef((_) => element);
    }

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
            actionComponent: (
                <Button getRef={buttonRefObtainer} icon={"chevron-down"}
                        onClick={() => actionComponentOnClick(1)}></Button>),
            width: 200,
            editable: "true",
        },
        {
            title: "Second name",
            width: 200,
            editable: "true",
        },
        {
            title: "Last name",
            width: "fill",
            editable: "true",
        }
    ]);

    return (
        <Stack padding={"5"} fullWidth={true} fullHeight={true}>
            <VirtualTable itemHeight={25} dataStorage={dataList} bufferSize={30} headersData={headers}
                          rowFactory={(id, key, headerConfig, showIndex, style) => (
                              <TableRow dataStorage={dataList} id={id} keyValue={key} key={key} style={style}
                                        headerConfiguration={headerConfig} showIndex={showIndex}/>)}
                          headerFactory={(key) =>
                              (<TableHeader key={key} headers={headers}></TableHeader>)}
            />

            {floatingPanelRef &&
                <CustomFloatingPanel isOpen={!!floatingOpenId} parentRef={floatingPanelRef}
                                     onClose={() => setFloatingOpenId(undefined)}>
                    <Panel>
                        <Stack padding={"0"} gap={"2"}>
                            <Paragraph maxLines={1} variant={"secondary"} dim={true}>Столбец</Paragraph>
                            <Button variant={"primary"} text={"Массовое обновление"} onClick={() => setIsMassUpdateOpen(true)}></Button>
                            <Button variant={"secondary"} text={"Массовое заполнение"}></Button>
                            <Button variant={"secondary"} text={"Форматирование"}></Button>
                            <Divider></Divider>
                            <Button variant={"danger"} text={"Очистить"}></Button>
                        </Stack>
                    </Panel>
                </CustomFloatingPanel>
            }


            <MassUpdateModal isOpen={isMassUpdateOpen} onOpen={() => setIsMassUpdateOpen(true)}
                             onClose={() => setIsMassUpdateOpen(false)}
                             columnName={"Имена"}
                             initialValue={"Мертвец И.О."}/>
        </Stack>
    )
}