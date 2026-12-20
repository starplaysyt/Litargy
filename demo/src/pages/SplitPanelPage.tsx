import {
    Badge,
    Button,
    ColorInput,
    HeaderLabel,
    Panel,
    Paragraph,
    ScrollableContainer,
    Section,
    SegmentedControl,
    type SplitHandleAppearance,
    SplitPane,
    SplitPanel,
    Stack,
    ToggleBox,
    ToolBar,
    ToolBarSeparator,
    ToolBarSpacer
} from "litargy";
import {useState} from "react";

const layerItems = Array.from({length: 18}, (_, index) => ({
    id: `layer-${index + 1}`,
    name: `Layer ${String(index + 1).padStart(2, "0")}`,
    kind: index % 3 === 0 ? "Vector" : index % 3 === 1 ? "Audio" : "Clip"
}));

const consoleLogs = Array.from({length: 24}, (_, index) => ({
    id: index + 1,
    text: `[00:0${Math.floor(index / 6)}:${String((index * 7) % 60).padStart(2, "0")}] Frame cache synced for layer-${(index % 12) + 1}`
}));

/** Showcase page displaying horizontal, vertical, nested, collapsible, and controlled SplitPanel layouts. */
export const SplitPanelPage = () => {
    const [outerSizes, setOuterSizes] = useState<number[]>([22, 54, 24]);
    const [innerSizes, setInnerSizes] = useState<number[]>([68, 32]);
    const [handleAppearance, setHandleAppearance] = useState<SplitHandleAppearance>("pill");
    const [selectedLayer, setSelectedLayer] = useState(layerItems[0].id);
    const [fillColor, setFillColor] = useState("#FACC14");
    const [visibleGrid, setVisibleGrid] = useState(true);

    return (
        <Stack gap="4">
            <Section
                title="SplitPanel Studio Workspace (Nested Horizontal + Vertical + Collapsible)"
                description="Drag borders to resize panes, double-click a divider to reset proportions, use Arrow/Shift+Arrow/Home/End keys on a divider, or click collapse chevrons."
                actions={
                    <Button
                        text="Reset Layout"
                        size="1"
                        variant="primary"
                        onClick={() => {
                            setOuterSizes([22, 54, 24]);
                            setInnerSizes([68, 32]);
                        }}
                    />
                }
            >
                <Panel surface="1" padding="0" radius="1" overflow="hidden">
                    <ToolBar appearance="attached" fullWidth ariaLabel="SplitPanel controls">
                        <HeaderLabel size="small" bold uppercase>
                            Handle Style
                        </HeaderLabel>
                        <SegmentedControl<SplitHandleAppearance>
                            value={handleAppearance}
                            size="1"
                            variant="primary"
                            ariaLabel="Split handle appearance"
                            options={[
                                {value: "pill", label: "Pill"},
                                {value: "line", label: "Line"},
                                {value: "gutter", label: "Gutter"}
                            ]}
                            onChange={setHandleAppearance}
                        />
                        <ToolBarSeparator/>
                        <Paragraph size="small" dim>
                            H: [{outerSizes.map((s) => `${Math.round(s)}%`).join(" / ")}] | V: [
                            {innerSizes.map((s) => `${Math.round(s)}%`).join(" / ")}]
                        </Paragraph>
                        <ToolBarSpacer/>
                        <Badge text="Nested Split" variant="info"/>
                    </ToolBar>

                    <div style={{height: "42rem", width: "100%", display: "flex"}}>
                        <SplitPanel
                            orientation="horizontal"
                            sizes={outerSizes}
                            defaultSizes={[22, 54, 24]}
                            handleAppearance={handleAppearance}
                            onResize={setOuterSizes}
                        >
                            <SplitPane minSize={120} maxSize={340} collapsible>
                                <div
                                    style={{
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        backgroundColor: "var(--comp-surface)"
                                    }}
                                >
                                    <div
                                        style={{
                                            padding: "var(--space-2) var(--space-3)",
                                            borderBottom: "var(--border-width-2) solid var(--comp-divider)"
                                        }}
                                    >
                                        <HeaderLabel size="small" bold uppercase>
                                            Layers ({layerItems.length})
                                        </HeaderLabel>
                                    </div>
                                    <ScrollableContainer padding="2" gap="1">
                                        {layerItems.map((layer) => (
                                            <Button
                                                key={layer.id}
                                                text={`${layer.name} · ${layer.kind}`}
                                                size="1"
                                                kind={selectedLayer === layer.id ? "primary" : "ghost"}
                                                variant={selectedLayer === layer.id ? "primary" : "secondary"}
                                                onClick={() => setSelectedLayer(layer.id)}
                                            />
                                        ))}
                                    </ScrollableContainer>
                                </div>
                            </SplitPane>

                            <SplitPane minSize={200}>
                                <SplitPanel
                                    orientation="vertical"
                                    sizes={innerSizes}
                                    defaultSizes={[68, 32]}
                                    handleAppearance={handleAppearance}
                                    onResize={setInnerSizes}
                                >
                                    <SplitPane minSize={120}>
                                        <div
                                            style={{
                                                height: "100%",
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "var(--gap-2)",
                                                padding: "var(--space-4)",
                                                backgroundColor: "var(--color-page-bg)"
                                            }}
                                        >
                                            <Badge text={selectedLayer} variant="primary"/>
                                            <div
                                                style={{
                                                    width: "16rem",
                                                    height: "9rem",
                                                    borderRadius: "var(--corner-radius-2)",
                                                    border: "var(--border-width-2) solid var(--comp-border-hover)",
                                                    backgroundColor: fillColor
                                                }}
                                            />
                                            <Paragraph size="small" dim>
                                                Canvas Viewport (Grid: {visibleGrid ? "Visible" : "Hidden"})
                                            </Paragraph>
                                        </div>
                                    </SplitPane>

                                    <SplitPane minSize={80} collapsible>
                                        <div
                                            style={{
                                                height: "100%",
                                                display: "flex",
                                                flexDirection: "column",
                                                backgroundColor: "var(--comp-surface)"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    padding: "var(--space-2) var(--space-3)",
                                                    borderBottom: "var(--border-width-2) solid var(--comp-divider)"
                                                }}
                                            >
                                                <HeaderLabel size="small" bold uppercase>
                                                    Timeline / Output Logs
                                                </HeaderLabel>
                                            </div>
                                            <ScrollableContainer padding="2" gap="1">
                                                {consoleLogs.map((entry) => (
                                                    <Paragraph key={entry.id} size="small" dim>
                                                        {entry.text}
                                                    </Paragraph>
                                                ))}
                                            </ScrollableContainer>
                                        </div>
                                    </SplitPane>
                                </SplitPanel>
                            </SplitPane>

                            <SplitPane minSize={140} maxSize={360} collapsible>
                                <ScrollableContainer padding="3" gap="3">
                                    <HeaderLabel size="small" bold uppercase>
                                        Inspector
                                    </HeaderLabel>
                                    <ColorInput value={fillColor} onChange={setFillColor}/>
                                    <ToggleBox
                                        checked={visibleGrid}
                                        variant="primary"
                                        label="Show Snap Grid"
                                        labelPosition="left"
                                        fullWidth
                                        onChange={setVisibleGrid}
                                    />
                                    <Paragraph size="small" dim>
                                        Selected: {selectedLayer}
                                    </Paragraph>
                                </ScrollableContainer>
                            </SplitPane>
                        </SplitPanel>
                    </div>
                </Panel>
            </Section>

            <Section
                title="Default Equal Split (Plain Children without SplitPane Wrapper)"
                description="Pass any ordered children directly into SplitPanel to divide 100% width equally."
            >
                <div style={{height: "16rem", width: "100%", display: "flex"}}>
                    <SplitPanel orientation="horizontal" handleAppearance={handleAppearance}>
                        <Panel surface="1" padding="3" radius="2">
                            <Stack gap="1">
                                <HeaderLabel size="small" bold uppercase>
                                    Pane 1 (33%)
                                </HeaderLabel>
                                <Paragraph size="small" dim>
                                    First ordered panel stretched to full height.
                                </Paragraph>
                            </Stack>
                        </Panel>
                        <Panel surface="2" padding="3" radius="2">
                            <Stack gap="1">
                                <HeaderLabel size="small" bold uppercase>
                                    Pane 2 (33%)
                                </HeaderLabel>
                                <Paragraph size="small" dim>
                                    Middle panel — double-click divider to reset.
                                </Paragraph>
                            </Stack>
                        </Panel>
                        <Panel surface="1" padding="3" radius="2">
                            <Stack gap="1">
                                <HeaderLabel size="small" bold uppercase>
                                    Pane 3 (33%)
                                </HeaderLabel>
                                <Paragraph size="small" dim>
                                    Third panel aligned across 100% parent width.
                                </Paragraph>
                            </Stack>
                        </Panel>
                    </SplitPanel>
                </div>
            </Section>
        </Stack>
    );
};
