import {
    Badge,
    type ControlSize,
    Grid,
    HeaderLabel,
    Panel,
    Paragraph,
    Section,
    SegmentedControl,
    type SegmentedControlAppearance,
    type SegmentedControlOption,
    Stack,
    type Variant
} from "litargy";
import {useState} from "react";

type ViewMode = "list" | "grid" | "columns";
type InspectorTab = "design" | "prototype" | "export";
type BlendMode = "normal" | "multiply" | "screen" | "overlay" | "darken" | "lighten";
type ExportFormat = "png" | "svg" | "webp" | "mp4";

const viewOptions: SegmentedControlOption<ViewMode>[] = [
    {value: "list", label: "List", icon: "menu"},
    {value: "grid", label: "Grid", icon: "star"},
    {value: "columns", label: "Columns", icon: "search"}
];

const inspectorOptions: SegmentedControlOption<InspectorTab>[] = [
    {value: "design", label: "Design"},
    {value: "prototype", label: "Prototype"},
    {value: "export", label: "Export"}
];

const blendOptions: SegmentedControlOption<BlendMode>[] = [
    {value: "normal", label: "Normal", description: "Default compositing"},
    {value: "multiply", label: "Multiply", description: "Darken highlights"},
    {value: "screen", label: "Screen", description: "Brighten shadows"},
    {value: "overlay", label: "Overlay", description: "Contrast boost"},
    {value: "darken", label: "Darken", description: "Keep min channel"},
    {value: "lighten", label: "Lighten", description: "Keep max channel", disabled: true}
];

const formatOptions: SegmentedControlOption<ExportFormat>[] = [
    {value: "png", label: "PNG", icon: "check"},
    {value: "svg", label: "SVG", icon: "star"},
    {value: "webp", label: "WebP", icon: "info"},
    {value: "mp4", label: "MP4", icon: "clock"}
];

const iconOnlyOptions: SegmentedControlOption<string>[] = [
    {value: "left", icon: "menu", title: "Align left"},
    {value: "center", icon: "star", title: "Center"},
    {value: "right", icon: "search", title: "Inspect"},
    {value: "time", icon: "clock", title: "Timeline"}
];

const appearances: SegmentedControlAppearance[] = ["joined", "separated", "underline"];
const sizes: ControlSize[] = ["1", "2", "3"];
const variants: Variant[] = [
    "inherit",
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

/** Showcase page displaying SegmentedControl appearances, multi-column grid layouts, sizes, variants, and keyboard navigation. */
export const SegmentedControlPage = () => {
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [inspectorTab, setInspectorTab] = useState<InspectorTab>("design");
    const [blendMode, setBlendMode] = useState<BlendMode>("normal");
    const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
    const [appearance, setAppearance] = useState<SegmentedControlAppearance>("joined");

    return (
        <Stack gap="4">
            <Section
                title="SegmentedControl Appearances"
                description="Single-selection grid control supporting joined, separated, and underline display modes with keyboard arrow navigation."
                actions={<Badge text={`Mode: ${appearance}`} variant="primary"/>}
            >
                <Panel surface="1" padding="4" radius="1">
                    <Stack gap="4">
                        <Stack direction="row" align="center" justify="between" wrap gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Interactive Preview
                            </HeaderLabel>
                            <SegmentedControl
                                value={appearance}
                                appearance="joined"
                                size="1"
                                variant="primary"
                                ariaLabel="Preview appearance"
                                options={[
                                    {value: "joined", label: "Joined"},
                                    {value: "separated", label: "Separated"},
                                    {value: "underline", label: "Underline"}
                                ]}
                                onChange={setAppearance}
                            />
                        </Stack>

                        <Grid columns={3} gap="4">
                            {appearances.map((mode) => (
                                <Panel key={mode} surface="2" padding="3" radius="2">
                                    <Stack gap="2">
                                        <HeaderLabel size="small" bold uppercase
                                                     variant={mode === appearance ? "primary" : "inherit"}>
                                            {mode}
                                        </HeaderLabel>
                                        <SegmentedControl
                                            options={viewOptions}
                                            value={viewMode}
                                            appearance={mode}
                                            fullWidth
                                            ariaLabel={`View mode ${mode}`}
                                            onChange={setViewMode}
                                        />
                                    </Stack>
                                </Panel>
                            ))}
                        </Grid>

                        <Paragraph size="small" dim>
                            Active view: {viewMode} | Inspector tab: {inspectorTab} | Blend: {blendMode} |
                            Format: {exportFormat}
                        </Paragraph>
                    </Stack>
                </Panel>
            </Section>

            <Section
                title="2D Grid Layouts (columns={2} / {3} / {4})"
                description="Multi-row grids with descriptions, icons, and disabled individual options across all appearances."
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                3x2 Rich Matrix ({appearance})
                            </HeaderLabel>
                            <SegmentedControl
                                options={blendOptions}
                                value={blendMode}
                                appearance={appearance}
                                columns={3}
                                fullWidth
                                ariaLabel="Blend mode"
                                onChange={setBlendMode}
                            />
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                2x2 Format Grid (separated) & Inspector Strip (underline)
                            </HeaderLabel>
                            <SegmentedControl
                                options={formatOptions}
                                value={exportFormat}
                                appearance="separated"
                                columns={2}
                                gap="2"
                                fullWidth
                                variant="info"
                                ariaLabel="Export format"
                                onChange={setExportFormat}
                            />
                            <SegmentedControl
                                options={inspectorOptions}
                                value={inspectorTab}
                                appearance="underline"
                                fullWidth
                                variant="primary"
                                ariaLabel="Inspector section"
                                onChange={setInspectorTab}
                            />
                        </Stack>
                    </Panel>
                </Grid>
            </Section>

            <Section
                title="Sizes, Icon-Only & ReadOnly / Disabled"
                description="Consistent sizing with Button/CheckBox/ToggleBox controls (1 / 2 / 3)."
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Sizes 1 / 2 / 3
                            </HeaderLabel>
                            {sizes.map((size) => (
                                <Stack key={size} direction="row" align="center" gap="3">
                  <span className="font-small" style={{minWidth: "6rem"}}>
                    Size {size}
                  </span>
                                    <SegmentedControl
                                        options={inspectorOptions}
                                        defaultValue="design"
                                        size={size}
                                        appearance={appearance}
                                        ariaLabel={`Size ${size}`}
                                    />
                                </Stack>
                            ))}
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                Icon-Only, ReadOnly & Disabled
                            </HeaderLabel>
                            <Stack direction="row" align="center" wrap gap="3">
                                <SegmentedControl
                                    options={iconOnlyOptions}
                                    defaultValue="center"
                                    appearance={appearance}
                                    ariaLabel="Icon toolbar"
                                />
                                <SegmentedControl
                                    options={inspectorOptions}
                                    defaultValue="prototype"
                                    appearance={appearance}
                                    readOnly
                                    ariaLabel="Readonly segmented"
                                />
                                <SegmentedControl
                                    options={inspectorOptions}
                                    defaultValue="export"
                                    appearance={appearance}
                                    disabled
                                    ariaLabel="Disabled segmented"
                                />
                            </Stack>
                        </Stack>
                    </Panel>
                </Grid>
            </Section>

            <Section title="All Color Variants" description="Selection highlight across all variants.">
                <Panel surface="1" padding="4" radius="1">
                    <Grid columns={2} gap="3">
                        {variants.map((variant) => (
                            <Panel key={variant} surface="2" padding="3" radius="2">
                                <Stack gap="2">
                                    <HeaderLabel size="small" bold uppercase variant={variant}>
                                        {variant}
                                    </HeaderLabel>
                                    <SegmentedControl
                                        options={inspectorOptions}
                                        defaultValue="design"
                                        appearance={appearance}
                                        variant={variant}
                                        fullWidth
                                        ariaLabel={`Variant ${variant}`}
                                    />
                                </Stack>
                            </Panel>
                        ))}
                    </Grid>
                </Panel>
            </Section>
        </Stack>
    );
};
