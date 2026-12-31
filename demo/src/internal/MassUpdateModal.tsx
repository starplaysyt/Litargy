import {
    Button,
    Divider,
    InputLabel,
    Modal,
    ModalBody,
    ModalFooter,
    ModalHeader,
    ObjectTableColumn,
    SimpleListTable,
    Stack,
    TextInput,
    useTableDataProvider
} from "@litargy";

export type MassUpdateModalProps = {
    isOpen: boolean,
    onOpen: () => void,
    onClose: () => void,

    columnName: string,
    initialValue: string,
}

export const MassUpdateModal = ({
                                    isOpen,
                                    onOpen,
                                    onClose,
                                    columnName,
                                    initialValue,
                                }: MassUpdateModalProps) => {

    const dataProvider = useTableDataProvider({
        mode: "local",
        data: [
            {id: '1', result: 'Гудронов Николай Бетонович'},
            {id: '2', result: 'Гудронов Н. Б.'},
            {id: '3', result: 'Гудронов НИКОЛАЙ Бетонович'},
            {id: '4', result: 'Гудронов НИКОЛАЙ Бетонович'},
            {id: '5', result: 'Гудронов НИКОЛАЙ Бетонович'},
            {id: '6', result: 'Гудронов НИКОЛАЙ Бетонович'},
            {id: '7', result: 'Гудронов НИКОЛАЙ Бетонович'},
            {id: '8', result: 'Гудронов НИКОЛАЙ Бетонович'},
        ],
        elementIdentifier: "id",
    })

    const columns: ObjectTableColumn<{
        id: string;
        result: string;
    }>[] = [
        {key: "id", mode: "hidden", caption: "Номер парсера"},
        {key: "result", mode: "default", caption: "Результат"},
    ]

    return (
        <Modal variant={"primary"} open={isOpen} onClose={onClose} onOpen={onOpen} onEscape={onClose}>
            <ModalHeader title={"Массовое обновление"} subtitle={columnName}></ModalHeader>
            <ModalBody>
                <Stack padding={"1"} gap={"3"}>
                    <InputLabel label={"Первичное значение"}>
                        <TextInput value={initialValue} variant={"primary"} readOnly={true}></TextInput>
                    </InputLabel>
                    <InputLabel label={"Итоговое значение"}>
                        <TextInput value={"Результат"}></TextInput>
                    </InputLabel>
                    <InputLabel label={"Результаты парсинга"}>
                        <SimpleListTable dataProvider={dataProvider} columns={columns}
                                         showFooter={false}/>
                    </InputLabel>
                    <Divider/>
                    <Stack direction={"row"} padding={"0"}>
                        <InputLabel label={"Фамилия"}>
                            <TextInput></TextInput>
                        </InputLabel>
                        <InputLabel label={"Имя"}>
                            <TextInput></TextInput>
                        </InputLabel>
                        <InputLabel label={"Отчество"}>
                            <TextInput></TextInput>
                        </InputLabel>
                    </Stack>
                </Stack>
            </ModalBody>
            <ModalFooter hint={"ESC - Выйти"}>
                <Button variant={"secondary"} text={"Назад"} onClick={onClose}></Button>
                <Button variant={"primary"} text={"Далее"} onClick={onClose}></Button>
            </ModalFooter>
        </Modal>
    )
}