import { useCallback, useState } from "react";
import {
  Badge,
  Button,
  HeaderLabel,
  ObjectTable,
  ObjectTableBody,
  ObjectTableFooter,
  type ObjectTableFooterVariant,
  ObjectTableHeader,
  type ObjectTableHeaderVariant,
  type ObjectTablePageRequest,
  type ObjectTableSelectionMode,
  PaginatedTable,
  Panel,
  Paragraph,
  SearchableTable,
  Section,
  SimpleListTable,
  Stack
} from "litargy";

type UserRow = {
  id: string;
  fullName: string;
  email: string;
  role: "ADMIN" | "TEACHER" | "STUDENT";
  status: "ACTIVE" | "INACTIVE";
  department: string;
};

const roles: UserRow["role"][] = ["ADMIN", "TEACHER", "STUDENT"];
const departments = ["Platform", "Engineering", "Security", "Analytics"];

const mockDatabase: UserRow[] = Array.from({ length: 87 }, (_, index) => {
  const num = index + 1;
  return {
    id: `#${String(num).padStart(3, "0")}`,
    fullName: `User ${num}`,
    email: `user${num}@example.com`,
    role: roles[index % roles.length],
    status: index % 5 === 0 ? "INACTIVE" : "ACTIVE",
    department: departments[index % departments.length]
  };
});

const roleVariantMap: Record<UserRow["role"], "primary" | "info" | "success"> = {
  ADMIN: "primary",
  TEACHER: "info",
  STUDENT: "success"
};

const renderUserCells = {
  fullName: (value: UserRow["fullName"]) => (
    <span style={{ fontWeight: "var(--font-weight-semibold)" }}>{value}</span>
  ),
  role: (value: UserRow["role"]) => (
    <Badge text={value} variant={roleVariantMap[value]} />
  ),
  status: (value: UserRow["status"]) => (
    <Badge
      text={value}
      variant={value === "ACTIVE" ? "success" : "danger"}
    />
  )
};

/** Showcases generic ObjectTable with async skip-based server pagination, selection modes, double-click protection, and presets. */
export const TablesPage = () => {
  const [selectionMode, setSelectionMode] = useState<ObjectTableSelectionMode>("multiple");
  const [headerVariant, setHeaderVariant] = useState<ObjectTableHeaderVariant | "none">("none");
  const [footerVariant, setFooterVariant] = useState<ObjectTableFooterVariant>("pagination");
  const [simulateError, setSimulateError] = useState(false);
  const [eventLog, setEventLog] = useState<string[]>([]);

  const pushLog = useCallback((entry: string) => {
    const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
    setEventLog((prev) => [`[${time}] ${entry}`, ...prev].slice(0, 6));
  }, []);

  const fetchUsersPage = useCallback(
    async ({ skip, pageSize, search }: ObjectTablePageRequest) => {
      await new Promise((resolve) => window.setTimeout(resolve, 350));

      if (simulateError) {
        throw new Error("Simulated API 503 error during skip pagination");
      }

      const query = search.trim().toLowerCase();
      const filtered = query
        ? mockDatabase.filter(
            (u) =>
              u.id.toLowerCase().includes(query) ||
              u.fullName.toLowerCase().includes(query) ||
              u.email.toLowerCase().includes(query) ||
              u.role.toLowerCase().includes(query)
          )
        : mockDatabase;

      return {
        items: filtered.slice(skip, skip + pageSize),
        total: filtered.length
      };
    },
    [simulateError]
  );

  return (
    <Stack gap="5">
      <Section
        title="ObjectTable<UserRow> — Server Skip Pagination & Composable Slots"
        description="Async onFetchPage({ page, pageSize, skip, search }), primary variant frame, columnsMode (with hidden department + fill email), and double-click guard"
      >
        <Stack gap="3">
          <Stack direction="row" wrap align="center" gap="2">
            <HeaderLabel size="small" uppercase>
              selectionMode:
            </HeaderLabel>
            {(["disabled", "single", "multiple"] as ObjectTableSelectionMode[]).map((mode) => (
              <Button
                key={mode}
                text={mode}
                size="1"
                kind={selectionMode === mode ? "primary" : "default"}
                variant={selectionMode === mode ? "primary" : "secondary"}
                onClick={() => setSelectionMode(mode)}
              />
            ))}

            <HeaderLabel size="small" uppercase>
              Header:
            </HeaderLabel>
            {(["none", "summary", "search", "compact"] as const).map((mode) => (
              <Button
                key={mode}
                text={mode}
                size="1"
                kind={headerVariant === mode ? "primary" : "default"}
                variant={headerVariant === mode ? "info" : "secondary"}
                onClick={() => setHeaderVariant(mode)}
              />
            ))}

            <HeaderLabel size="small" uppercase>
              Footer:
            </HeaderLabel>
            {(["pagination", "simple", "status"] as ObjectTableFooterVariant[]).map((mode) => (
              <Button
                key={mode}
                text={mode}
                size="1"
                kind={footerVariant === mode ? "primary" : "default"}
                variant={footerVariant === mode ? "success" : "secondary"}
                onClick={() => setFooterVariant(mode)}
              />
            ))}

            <Button
              text={simulateError ? "Error Mode: ON" : "Simulate Error"}
              size="1"
              kind={simulateError ? "primary" : "default"}
              variant="danger"
              onClick={() => setSimulateError((prev) => !prev)}
            />
          </Stack>

          <div style={{ height: "42rem", display: "flex", flexDirection: "column" }}>
            <ObjectTable<UserRow>
              key={`${simulateError}-${selectionMode}`}
              onFetchPage={fetchUsersPage}
              fields={["id", "fullName", "email", "role", "status", "department"]}
              captions={["ID", "Full Name", "Email", "Role", "Status", "Dept"]}
              columnsMode={["default", "doubled", "fill", "default", "default", "hidden"]}
              renderCell={renderUserCells}
              selectionMode={selectionMode}
              elementIdentifier="id"
              variant="primary"
              onSelectionChanged={(id) => pushLog(`onSelectionChanged -> ${String(id)}`)}
              onSelectionChangedRange={(ids) =>
                pushLog(`onSelectionChangedRange -> [${ids.join(", ")}]`)
              }
              onElementClick={(id) => pushLog(`onElementClick -> ${String(id)}`)}
              onElementDoubleClick={(id) => pushLog(`onElementDoubleClick -> ${String(id)}`)}
            >
              {headerVariant !== "none" && (
                <ObjectTableHeader
                  variant={headerVariant}
                  title="System Users"
                  subtitle="Skip-paginated server directory (87 users)"
                  actions={<Button icon="star" text="Invite" size="1" kind="primary" variant="primary" />}
                />
              )}
              <ObjectTableBody />
              <ObjectTableFooter variant={footerVariant} />
            </ObjectTable>
          </div>

          <Panel surface="2" padding="3" radius="2">
            <Stack gap="1">
              <Stack direction="row" align="center" justify="between">
                <HeaderLabel size="small" bold uppercase>
                  Delegate Event Log (single click deferred 220ms against double-click)
                </HeaderLabel>
                <Button text="Clear" size="1" kind="ghost" onClick={() => setEventLog([])} />
              </Stack>
              {eventLog.length === 0 ? (
                <Paragraph size="small" dim>
                  Click or double-click any row above to inspect delegates.
                </Paragraph>
              ) : (
                eventLog.map((line, idx) => (
                  <Paragraph key={idx} size="small">
                    {line}
                  </Paragraph>
                ))
              )}
            </Stack>
          </Panel>
        </Stack>
      </Section>

      <Section
        title="Predefined Table Presets (SearchableTable, PaginatedTable, SimpleListTable)"
        description="Ready-to-use generic compositions built from ObjectTable, ObjectTableHeader, ObjectTableBody, and ObjectTableFooter"
      >
        <Stack gap="4">
          <div style={{ height: "32rem", display: "flex", flexDirection: "column" }}>
            <SearchableTable<UserRow>
              title="SearchableTable Preset"
              subtitle="Client-side search + pagination + multiple selection"
              data={mockDatabase}
              captions={["ID", "Full Name", "Email", "Role", "Status", "Department"]}
              columnsMode={["default", "doubled", "fill", "default", "default", "default"]}
              renderCell={renderUserCells}
              selectionMode="multiple"
              defaultPageSize={10}
            />
          </div>

          <div style={{ height: "28rem", display: "flex", flexDirection: "column" }}>
            <PaginatedTable<UserRow>
              title="PaginatedTable Preset"
              data={mockDatabase.slice(0, 35)}
              columnsMode={["default", "doubled", "fill", "default", "default", "hidden"]}
              renderCell={renderUserCells}
              selectionMode="single"
              defaultPageSize={10}
              variant="info"
            />
          </div>

          <div style={{ height: "24rem", display: "flex", flexDirection: "column" }}>
            <SimpleListTable<UserRow>
              title="SimpleListTable Preset"
              data={mockDatabase.slice(0, 6)}
              columnsMode={["default", "doubled", "fill", "default", "default", "hidden"]}
              renderCell={renderUserCells}
              selectionMode="disabled"
              onElementClick={(id) => pushLog(`SimpleListTable click -> ${String(id)}`)}
            />
          </div>
        </Stack>
      </Section>
    </Stack>
  );
};
