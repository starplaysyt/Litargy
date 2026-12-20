import {
    Badge,
    CheckBox,
    type ControlSize,
    Divider,
    Grid,
    HeaderLabel,
    InputLabel,
    Panel,
    Paragraph,
    Section,
    Stack,
    ToggleBox,
    type Variant
} from "litargy";
import {useState} from "react";

const variants: Variant[] = [
    "inherit",
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

const sizes: ControlSize[] = ["1", "2", "3"];

type PermissionKey = "read" | "write" | "export";

/** Showcase page displaying CheckBox and ToggleBox across sizes, variants, states, labels, and track indicators. */
export const SelectionControlsPage = () => {
    const [permissions, setPermissions] = useState<Record<PermissionKey, boolean>>({
        read: true,
        write: false,
        export: true
    });

    const [autoSave, setAutoSave] = useState(true);
    const [snapToGrid, setSnapToGrid] = useState(true);
    const [hardwareAccel, setHardwareAccel] = useState(false);
    const [compactIcons, setCompactIcons] = useState(true);
    const [cleanSwitch, setCleanSwitch] = useState(true);

    const selectedCount = Object.values(permissions).filter(Boolean).length;
    const allChecked = selectedCount === 3;
    const someChecked = selectedCount > 0 && selectedCount < 3;

    const toggleAllPermissions = (next: boolean) => {
        setPermissions({read: next, write: next, export: next});
    };

    return (
        <Stack gap="4">
            <Section
                title="CheckBox & ToggleBox"
                description="Boolean and tri-state controls with optional inline label, description, labelPosition, sizes 1-3, readOnly/disabled states, and track indicators."
                actions={<Badge text="Primitives" variant="primary"/>}
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                CheckBox: Tri-State & Hierarchy
                            </HeaderLabel>
                            <CheckBox
                                checked={allChecked}
                                indeterminate={someChecked}
                                variant="primary"
                                label="All workspace permissions"
                                description="Toggles read, write, and export access together."
                                onChange={toggleAllPermissions}
                            />
                            <Divider/>
                            <div style={{paddingLeft: "var(--space-4)"}}>
                                <Stack gap="2">
                                    <CheckBox
                                        checked={permissions.read}
                                        label="Read files"
                                        description="Inspect project tree and metadata"
                                        onChange={(next) => setPermissions((p) => ({...p, read: next}))}
                                    />
                                    <CheckBox
                                        checked={permissions.write}
                                        label="Modify timeline & layers"
                                        description="Create, rename, and reorder items"
                                        onChange={(next) => setPermissions((p) => ({...p, write: next}))}
                                    />
                                    <CheckBox
                                        checked={permissions.export}
                                        label="Render & export assets"
                                        description="Allow background export jobs"
                                        onChange={(next) => setPermissions((p) => ({...p, export: next}))}
                                    />
                                </Stack>
                            </div>
                            <Paragraph size="small" dim>
                                Active permissions: {selectedCount} / 3
                            </Paragraph>
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                ToggleBox: Settings Rows & Indicators
                            </HeaderLabel>
                            <ToggleBox
                                checked={autoSave}
                                variant="primary"
                                label="Auto-save project"
                                description="Built-in I / O track indicators (default)"
                                labelPosition="left"
                                fullWidth
                                onChange={setAutoSave}
                            />
                            <Divider/>
                            <ToggleBox
                                checked={snapToGrid}
                                variant="success"
                                label="Snap to pixel grid"
                                description="Custom onIcon / offIcon inside track"
                                labelPosition="left"
                                fullWidth
                                onIcon="check"
                                offIcon="close"
                                onChange={setSnapToGrid}
                            />
                            <Divider/>
                            <ToggleBox
                                checked={cleanSwitch}
                                variant="info"
                                label="Minimal pill track"
                                description="showIndicators={false} hides I / O markers"
                                labelPosition="left"
                                fullWidth
                                showIndicators={false}
                                onChange={setCleanSwitch}
                            />
                            <Divider/>
                            <ToggleBox
                                checked={hardwareAccel}
                                variant="warning"
                                label="Experimental GPU decode"
                                description={`Current state: ${hardwareAccel ? "enabled" : "disabled"}`}
                                labelPosition="left"
                                fullWidth
                                onChange={setHardwareAccel}
                            />
                        </Stack>
                    </Panel>
                </Grid>
            </Section>

            <Section
                title="Sizes, States & Bare Mode"
                description="Preset sizes 1 / 2 / 3, readOnly vs disabled visuals, and bare controls inside InputLabel."
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                CheckBox Sizes & States
                            </HeaderLabel>
                            <Stack direction="row" align="center" wrap gap="4">
                                {sizes.map((size) => (
                                    <CheckBox
                                        key={size}
                                        size={size}
                                        defaultChecked
                                        variant="primary"
                                        label={`Size ${size}`}
                                    />
                                ))}
                            </Stack>
                            <Stack direction="row" align="center" wrap gap="4">
                                <CheckBox defaultChecked readOnly label="Readonly on"/>
                                <CheckBox readOnly label="Readonly off"/>
                                <CheckBox defaultChecked disabled label="Disabled on"/>
                                <CheckBox disabled label="Disabled off"/>
                            </Stack>
                            <InputLabel label="BARE MODE IN INPUTLABEL">
                                <Stack direction="row" align="center" gap="3">
                                    <CheckBox defaultChecked ariaLabel="Bare checkbox 1"/>
                                    <CheckBox indeterminate ariaLabel="Bare checkbox 2" variant="info"/>
                                    <CheckBox ariaLabel="Bare checkbox 3"/>
                                </Stack>
                            </InputLabel>
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                ToggleBox Sizes & States
                            </HeaderLabel>
                            <Stack direction="row" align="center" wrap gap="4">
                                {sizes.map((size) => (
                                    <ToggleBox
                                        key={size}
                                        size={size}
                                        checked={compactIcons}
                                        variant="primary"
                                        label={`Size ${size}`}
                                        onChange={setCompactIcons}
                                    />
                                ))}
                            </Stack>
                            <Stack direction="row" align="center" wrap gap="4">
                                <ToggleBox defaultChecked readOnly label="Readonly on"/>
                                <ToggleBox readOnly label="Readonly off"/>
                                <ToggleBox defaultChecked disabled label="Disabled on"/>
                                <ToggleBox disabled label="Disabled off"/>
                            </Stack>
                            <InputLabel label="BARE MODE IN INPUTLABEL">
                                <Stack direction="row" align="center" gap="3">
                                    <ToggleBox defaultChecked ariaLabel="Bare toggle 1"/>
                                    <ToggleBox defaultChecked onIcon="check" offIcon="close" variant="success"
                                               ariaLabel="Bare toggle 2"/>
                                    <ToggleBox showIndicators={false} ariaLabel="Bare toggle 3"/>
                                </Stack>
                            </InputLabel>
                        </Stack>
                    </Panel>
                </Grid>
            </Section>

            <Section
                title="All Color Variants"
                description="Checked and active highlights map cleanly via --comp-selection-* tokens."
            >
                <Panel surface="1" padding="4" radius="1">
                    <Grid columns={3} gap="3">
                        {variants.map((variant) => (
                            <Panel key={variant} surface="2" padding="3" radius="2">
                                <Stack gap="2">
                                    <HeaderLabel size="small" bold uppercase variant={variant}>
                                        {variant}
                                    </HeaderLabel>
                                    <Stack direction="row" align="center" justify="between" gap="2">
                                        <CheckBox defaultChecked variant={variant} label="Checked"/>
                                        <ToggleBox defaultChecked variant={variant} ariaLabel={`Toggle ${variant}`}/>
                                    </Stack>
                                </Stack>
                            </Panel>
                        ))}
                    </Grid>
                </Panel>
            </Section>
        </Stack>
    );
};
