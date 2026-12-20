import {
    Badge,
    Button,
    ColorInput,
    type ControlSize,
    Grid,
    HeaderLabel,
    Panel,
    Paragraph,
    Section,
    SegmentedControl,
    Stack,
    ToggleBox,
    ToolBar,
    type ToolBarAppearance,
    ToolBarGroup,
    ToolBarSeparator,
    ToolBarSpacer
} from "litargy";
import {useState} from "react";

type ToolId = "select" | "search" | "calendar" | "clock";
type ModeId = "edit" | "preview" | "export";

const appearances: ToolBarAppearance[] = [
    "solid",
    "elevated",
    "floating",
    "ghost",
    "attached"
];

const sizes: ControlSize[] = ["1", "2", "3"];

/** Showcase page displaying horizontal and vertical ToolBar surfaces, appearances, groups, separators, and embedded controls. */
export const ToolBarPage = () => {
    const [appearance, setAppearance] = useState<ToolBarAppearance>("elevated");
    const [activeTool, setActiveTool] = useState<ToolId>("select");
    const [mode, setMode] = useState<ModeId>("edit");
    const [snap, setSnap] = useState(true);
    const [strokeColor, setStrokeColor] = useState("#FACC14");

    return (
        <Stack gap="4">
            <Section
                title="ToolBar Appearances & Full-Width Editor Bar"
                description="Enhanced toolbar surface supporting solid, elevated, floating, ghost, and attached appearances in horizontal or vertical orientation."
                actions={<Badge text={appearance} variant="primary"/>}
            >
                <Panel surface="1" padding="4" radius="1">
                    <Stack gap="4">
                        <Stack direction="row" align="center" justify="between" wrap gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Select Appearance
                            </HeaderLabel>
                            <SegmentedControl<ToolBarAppearance>
                                value={appearance}
                                size="1"
                                variant="primary"
                                ariaLabel="Toolbar appearance"
                                options={appearances.map((item) => ({value: item, label: item}))}
                                onChange={setAppearance}
                            />
                        </Stack>

                        <ToolBar appearance={appearance} fullWidth wrap ariaLabel="Main editor toolbar">
                            <ToolBarGroup joined label="Tools">
                                <Button
                                    icon="menu"
                                    size="1"
                                    kind={activeTool === "select" ? "primary" : "ghost"}
                                    variant={activeTool === "select" ? "primary" : "secondary"}
                                    title="Select"
                                    onClick={() => setActiveTool("select")}
                                />
                                <Button
                                    icon="search"
                                    size="1"
                                    kind={activeTool === "search" ? "primary" : "ghost"}
                                    variant={activeTool === "search" ? "primary" : "secondary"}
                                    title="Zoom / Inspect"
                                    onClick={() => setActiveTool("search")}
                                />
                                <Button
                                    icon="calendar"
                                    size="1"
                                    kind={activeTool === "calendar" ? "primary" : "ghost"}
                                    variant={activeTool === "calendar" ? "primary" : "secondary"}
                                    title="Keyframes"
                                    onClick={() => setActiveTool("calendar")}
                                />
                            </ToolBarGroup>

                            <ToolBarSeparator/>

                            <SegmentedControl<ModeId>
                                value={mode}
                                size="1"
                                appearance="joined"
                                variant="primary"
                                ariaLabel="Workspace mode"
                                options={[
                                    {value: "edit", label: "Edit"},
                                    {value: "preview", label: "Preview"},
                                    {value: "export", label: "Export"}
                                ]}
                                onChange={setMode}
                            />

                            <ToolBarSeparator/>

                            <ToolBarGroup gap="2">
                                <div style={{width: "13.5rem"}}>
                                    <ColorInput value={strokeColor} onChange={setStrokeColor}/>
                                </div>
                                <ToggleBox
                                    checked={snap}
                                    size="1"
                                    variant="success"
                                    label="Snap"
                                    onChange={setSnap}
                                />
                            </ToolBarGroup>

                            <ToolBarSpacer/>

                            <ToolBarGroup gap="1">
                                <Button icon="info" text="Help" size="1" kind="ghost"/>
                                <Button icon="check" text="Publish" size="1" kind="primary" variant="primary"/>
                            </ToolBarGroup>
                        </ToolBar>

                        <Paragraph size="small" dim>
                            Tool: {activeTool} | Mode: {mode} | Stroke: {strokeColor} | Snap: {String(snap)}
                        </Paragraph>
                    </Stack>
                </Panel>
            </Section>

            <Section
                title="Vertical Dock & Floating Canvas ToolBar"
                description="Mini workspace mockup combining an attached top bar, vertical tool dock, and floating bottom action bar."
            >
                <Panel surface="1" padding="0" radius="1" overflow="hidden">
                    <ToolBar appearance="attached" fullWidth ariaLabel="Document header toolbar">
                        <HeaderLabel size="small" bold uppercase>
                            Canvas Studio
                        </HeaderLabel>
                        <ToolBarSeparator/>
                        <Button icon="star" text="Components" size="1" kind="ghost"/>
                        <Button icon="menu" text="Layers" size="1" kind="ghost"/>
                        <ToolBarSpacer/>
                        <Badge text="100%" variant="info"/>
                    </ToolBar>

                    <div
                        style={{
                            display: "flex",
                            minHeight: "26rem",
                            backgroundColor: "var(--color-page-bg)"
                        }}
                    >
                        <ToolBar
                            orientation="vertical"
                            appearance="attached"
                            ariaLabel="Vertical tool dock"
                        >
                            <ToolBarGroup joined>
                                <Button
                                    icon="menu"
                                    size="1"
                                    kind={activeTool === "select" ? "primary" : "ghost"}
                                    variant={activeTool === "select" ? "primary" : "secondary"}
                                    title="Select"
                                    onClick={() => setActiveTool("select")}
                                />
                                <Button
                                    icon="search"
                                    size="1"
                                    kind={activeTool === "search" ? "primary" : "ghost"}
                                    variant={activeTool === "search" ? "primary" : "secondary"}
                                    title="Zoom"
                                    onClick={() => setActiveTool("search")}
                                />
                                <Button
                                    icon="clock"
                                    size="1"
                                    kind={activeTool === "clock" ? "primary" : "ghost"}
                                    variant={activeTool === "clock" ? "primary" : "secondary"}
                                    title="Timeline"
                                    onClick={() => setActiveTool("clock")}
                                />
                            </ToolBarGroup>
                            <ToolBarSeparator/>
                            <Button icon="warning" size="1" kind="ghost" title="Inspect"/>
                            <ToolBarSpacer/>
                            <Button icon="info" size="1" kind="ghost" title="Settings"/>
                        </ToolBar>

                        <div
                            style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "var(--space-4)"
                            }}
                        >
                            <Paragraph size="small" dim>
                                Active vertical dock tool: {activeTool}
                            </Paragraph>

                            <div
                                style={{
                                    width: "14rem",
                                    height: "8rem",
                                    borderRadius: "var(--corner-radius-2)",
                                    border: "var(--border-width-2) dashed var(--comp-border-hover)",
                                    backgroundColor: strokeColor,
                                    opacity: 0.85
                                }}
                            />

                            <ToolBar appearance="floating" size="2" ariaLabel="Floating canvas actions">
                                <Button icon="check" text="Apply" size="1" kind="primary" variant="primary"/>
                                <ToolBarSeparator/>
                                <Button icon="close" text="Reset" size="1" kind="ghost" variant="danger"/>
                            </ToolBar>
                        </div>
                    </div>
                </Panel>
            </Section>

            <Section title="All Appearances & Sizes"
                     description="Side-by-side comparison across solid, elevated, floating, ghost, and attached bars.">
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Appearances
                            </HeaderLabel>
                            {appearances.map((item) => (
                                <Stack key={item} direction="row" align="center" justify="between" gap="3">
                  <span className="font-small" style={{minWidth: "8rem"}}>
                    {item}
                  </span>
                                    <ToolBar appearance={item} size="1" ariaLabel={`Appearance ${item}`}>
                                        <Button icon="menu" size="1" kind="ghost"/>
                                        <Button icon="star" size="1" kind="primary" variant="primary"/>
                                        <ToolBarSeparator/>
                                        <Button icon="check" text="Save" size="1" kind="default"/>
                                    </ToolBar>
                                </Stack>
                            ))}
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Sizes 1 / 2 / 3
                            </HeaderLabel>
                            {sizes.map((size) => (
                                <Stack key={size} direction="row" align="center" justify="between" gap="3">
                  <span className="font-small" style={{minWidth: "8rem"}}>
                    Size {size}
                  </span>
                                    <ToolBar size={size} appearance="solid" ariaLabel={`Size ${size}`}>
                                        <Button icon="menu" size={size} kind="ghost"/>
                                        <Button icon="star" text="Tool" size={size} kind="primary" variant="primary"/>
                                        <ToolBarSeparator/>
                                        <Button icon="check" size={size} kind="default"/>
                                    </ToolBar>
                                </Stack>
                            ))}
                        </Stack>
                    </Panel>
                </Grid>
            </Section>
        </Stack>
    );
};
