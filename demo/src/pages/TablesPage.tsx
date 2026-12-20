import {useCallback, useRef, useState} from "react";
import {
    Badge,
    Button,
    HeaderLabel,
    ObjectTable,
    ObjectTableBody,
    type ObjectTableCellHelpers,
    type ObjectTableColumn,
    ObjectTableFooter,
    ObjectTableHeader,
    type ObjectTablePageRequest,
    type ObjectTableSelectionMode,
    PaginatedTable,
    Panel,
    Paragraph,
    SearchableTable,
    Section,
    SimpleListTable,
    Stack,
    type TableDataMode,
    type TableFieldChange,
    type TableFieldSaveResult,
    TextInput,
    useTableDataProvider
} from "litargy";

type UserRow = {
    id: number;
    fullName: string;
    email: string;
    role: string | number | undefined;
    score: number;
    birthDate: string;
};

const initialUsers: UserRow[] = Array.from({length: 36}, (_, index) => ({
    id: index + 1,
    fullName: `User ${index + 1}`,
    email: `user${index + 1}@example.com`,
    role: index % 2 ? 42 : "student",
    score: index + 10,
    birthDate: "2000-01-01"
}));

const columns: ObjectTableColumn<UserRow>[] = [
    {key: "id", caption: "ID"},
    {key: "fullName", caption: "Full name", mode: "doubled", isInput: true, editor: {type: "text"}},
    {key: "email", caption: "Email", mode: "fill", isInput: true, editor: {type: "text"}},
    {
        key: "role", caption: "Role", isInput: true, editor: {
            type: "comboBox", isInputAllowed: true,
            onGetData: async () => [{id: "student", label: "Student"}, {id: 42, label: "Teacher"}]
        }
    },
    {
        key: "birthDate",
        caption: "Birth date",
        isInput: true,
        editor: {type: "date", minDate: "1900-01-01", maxDate: "2100-12-31"}
    },
    {
        key: "score", caption: "Score", isInput: true, editor: {
            type: "number", min: 0, max: 100,
            codec: {toInput: (value) => value, fromInput: (value) => value ?? 0}
        }
    }
];

const CustomNameCell = ({record, helpers}: { record: UserRow; helpers: ObjectTableCellHelpers<UserRow> }) => {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState(record.fullName);
    return editing ? (
        <span onClick={helpers.onInputClick}>
      <TextInput autoFocus value={value} onChange={setValue} onLeave={(next) => {
          setEditing(false);
          helpers.onInputComplete(next);
      }}/>
    </span>
    ) : (
        <Button size="1" kind="ghost" text={record.fullName} disabled={helpers.disabled} onClick={(event) => {
            helpers.onInputClick(event);
            setValue(record.fullName);
            setEditing(true);
        }}/>
    );
};

const TablePlayground = ({mode}: { mode: TableDataMode }) => {
    const database = useRef(initialUsers.map((row) => ({...row})));
    const [selectionMode, setSelectionMode] = useState<ObjectTableSelectionMode>("multiple");
    const [customPaint, setCustomPaint] = useState(false);
    const [log, setLog] = useState("No event yet");
    const [headerClicks, setHeaderClicks] = useState(0);
    const fetchPage = useCallback(async ({skip, pageSize, search}: ObjectTablePageRequest) => {
        await new Promise((resolve) => window.setTimeout(resolve, 200));
        const query = search.trim().toLowerCase();
        const rows = database.current.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(query)));
        return {items: rows.slice(skip, skip + pageSize).map((row) => ({...row})), total: rows.length};
    }, []);
    const saveChange = useCallback(async (change: TableFieldChange<UserRow>) => {
        await new Promise((resolve) => window.setTimeout(resolve, 200));
        if (change.field === "email" && String(change.value).includes("reject")) throw new Error("Server rejected this email");
        database.current = database.current.map((row) => row.id === change.recordId ? {
            ...row,
            [change.field]: change.value
        } : row);
    }, []);
    const saveChanges = useCallback(async (changes: TableFieldChange<UserRow>[]): Promise<TableFieldSaveResult<UserRow>[]> => {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        return changes.map((change) => {
            if (change.field === "email" && String(change.value).includes("reject")) {
                return {recordId: change.recordId, field: change.field, error: "Server rejected this email"};
            }
            database.current = database.current.map((row) => row.id === change.recordId ? {
                ...row,
                [change.field]: change.value
            } : row);
            return {recordId: change.recordId, field: change.field};
        });
    }, []);
    const provider = useTableDataProvider<UserRow>({
        mode,
        data: initialUsers,
        elementIdentifier: "id",
        onFetchPage: fetchPage,
        onSaveChange: saveChange,
        onSaveChanges: saveChanges
    });

    return (
        <Stack gap="3">
            <Stack direction="row" wrap align="center" gap="2">
                <HeaderLabel size="small" uppercase>Selection:</HeaderLabel>
                {(["disabled", "single", "multiple"] as ObjectTableSelectionMode[]).map((value) => (
                    <Button key={value} text={value} size="1" kind={selectionMode === value ? "primary" : "default"}
                            variant={selectionMode === value ? "primary" : "secondary"}
                            onClick={() => setSelectionMode(value)}/>
                ))}
                <Button text={customPaint ? "Custom paint: on" : "Custom paint: off"} size="1" variant="info"
                        onClick={() => setCustomPaint((value) => !value)}/>
                {mode === "deferred" &&
                    <Button text={`Save changes (${provider.pendingChanges.length})`} size="1" kind="primary"
                            variant="primary" loading={provider.saving}
                            disabled={!provider.pendingChanges.length || provider.lockedIds.length > 0}
                            onClick={() => void provider.save()}/>}
            </Stack>
            <Paragraph size="small" dim>
                Use Ctrl + wheel or a touchpad pinch over the table to zoom. Try the Count button in the Full name
                column header; its counter is displayed below the table. Click an editable cell to edit; click its right
                edge or use checkboxes to select rows. Type a role prefix to search options. An exact role label
                resolves to its ID on leave. Enter an email containing “reject” to simulate a server error.
            </Paragraph>
            <div style={{height: "42rem", display: "flex", flexDirection: "column"}}>
                <ObjectTable<UserRow>
                    dataProvider={provider}
                    columns={columns.map((column) => column.key === "fullName" ? {
                        ...column,
                        headerContent: <Button size="1" kind="primary" variant="info" text="Count"
                                               onClick={() => setHeaderClicks((count) => count + 1)}/>
                    } : column)}
                    selectionMode={selectionMode}
                    variant="primary"
                    onSelectionChanged={(id) => setLog(`Selected: ${String(id)}`)}
                    onSelectionChangedRange={(ids) => setLog(`Selected: ${ids.join(", ")}`)}
                    onElementClick={(id) => setLog(`Clicked: ${id}`)}
                    onElementChanged={async (oldRecord, proposedRecord) => {
                        setLog(oldRecord === proposedRecord ? `Unchanged: ${oldRecord.id}` : `Changed: ${oldRecord.id}`);
                        if (!proposedRecord.fullName.trim()) return undefined;
                        return proposedRecord;
                    }}
                    onCellPaint={customPaint ? (record, column, helpers) => {
                        if (column.key === "fullName" && column.isInput) return <CustomNameCell record={record}
                                                                                                helpers={helpers}/>;
                        if (column.key === "role") return <Badge text={String(record.role ?? "—")}
                                                                 variant={record.role === 42 ? "info" : "success"}/>;
                        return String(record[column.key] ?? "—");
                    } : undefined}
                >
                    <ObjectTableHeader variant="search" title="Users" subtitle={`Data mode: ${mode}`}/>
                    <ObjectTableBody/>
                    <ObjectTableFooter/>
                </ObjectTable>
            </div>
            <Panel surface="2" padding="3" radius="2">
                <Stack gap="1">
                    <Paragraph size="small">Header button clicks: {headerClicks}</Paragraph>
                    <Paragraph size="small">Last event: {log}</Paragraph>
                    <Paragraph size="small" dim>Pending fields: {provider.pendingChanges.length} · Field
                        errors: {provider.fieldErrors.length}</Paragraph>
                    {provider.error && <Paragraph size="small" variant="danger">{provider.error}</Paragraph>}
                </Stack>
            </Panel>
        </Stack>
    );
};

const PresetExamples = () => {
    const first = useTableDataProvider<UserRow>({mode: "local", data: initialUsers});
    const second = useTableDataProvider<UserRow>({mode: "local", data: initialUsers});
    const third = useTableDataProvider<UserRow>({mode: "local", data: initialUsers});
    return <Stack gap="4">
        <div style={{height: "28rem", display: "flex", flexDirection: "column"}}>
            <SearchableTable<UserRow> dataProvider={first} columns={columns} title="Searchable preset"
                                      selectionMode="multiple" defaultPageSize={10}/>
        </div>
        <div style={{height: "24rem", display: "flex", flexDirection: "column"}}>
            <PaginatedTable<UserRow> dataProvider={third} columns={columns} title="Paginated preset"
                                     selectionMode="single"/>
        </div>
        <div style={{height: "24rem", display: "flex", flexDirection: "column"}}>
            <SimpleListTable<UserRow> dataProvider={second} columns={columns} title="Simple list preset"
                                      selectionMode="disabled"/>
        </div>
    </Stack>;
};

/** Showcases table providers, cell editing, and custom painting. */
export const TablesPage = () => {
    const [mode, setMode] = useState<TableDataMode>("local");
    return <Stack gap="5">
        <Section title="ObjectTable data providers"
                 description="Edit cells with local, immediate, or deferred persistence. Re-entering a mode resets this demonstration.">
            <Stack gap="3">
                <HeaderLabel size="small" uppercase>Provider mode</HeaderLabel>
                <Stack direction="row" gap="2" wrap>
                    {(["local", "immediate", "deferred"] as TableDataMode[]).map((value) => <Button key={value}
                                                                                                    text={value}
                                                                                                    size="1"
                                                                                                    kind={mode === value ? "primary" : "default"}
                                                                                                    variant="primary"
                                                                                                    onClick={() => setMode(value)}/>)}
                </Stack>
                <TablePlayground key={mode} mode={mode}/>
            </Stack>
        </Section>
        <Section title="Table presets"
                 description="Searchable and simple compositions share the same data provider API.">
            <PresetExamples/>
        </Section>
    </Stack>;
};
