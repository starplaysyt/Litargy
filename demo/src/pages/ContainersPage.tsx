import {
    Badge,
    Button,
    type ContainerAppearance,
    type ContainerSurface,
    Divider,
    Grid,
    HeaderLabel,
    PageContainer,
    Panel,
    Paragraph,
    ScrollableContainer,
    Section,
    Stack,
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

const surfaces: ContainerSurface[] = ["1", "2", "3"];
const appearances: ContainerAppearance[] = ["solid", "soft", "ghost"];

/** Showcase page displaying Panel, Stack, Grid, Section, Divider, and PageContainer across surfaces, appearances, and variants. */
export const ContainersPage = () => {
    const [hoverCount, setHoverCount] = useState(0);

    return (
        <PageContainer padding="0" gap="4" maxWidth="full" className="containers-demo">
            <div style={{paddingTop: "var(--space-4)"}}>
                <Section
                    title="Panel — Surfaces (1 / 2 / 3) & Appearances (solid / soft / ghost)"
                    description="Surface containers control background elevation, borders, radii, padding, shadows, and variant cascade."
                    actions={<Badge icon="star" text="6 Components" variant="info"/>}
                >
                    <Grid columns={3} gap="3">
                        {surfaces.map((surface) => (
                            <Panel key={surface} surface={surface} padding="3" radius="2" hoverable>
                                <Stack gap="2">
                                    <HeaderLabel size="md" bold uppercase>
                                        surface=&quot;{surface}&quot;
                                    </HeaderLabel>
                                    <Paragraph size="small" dim>
                                        Maps to --comp-surface{surface === "1" ? "" : `-${surface}`} with hoverable
                                        glow.
                                    </Paragraph>
                                </Stack>
                            </Panel>
                        ))}
                    </Grid>

                    <Divider label="Appearances x Variants"/>

                    <Grid columns="auto-fit" minChildWidth="22rem" gap="3">
                        {variants.map((variant) => (
                            <Panel key={variant} variant={variant} appearance="soft" padding="3" radius="2">
                                <Stack gap="2">
                                    <Stack direction="row" align="center" justify="between" gap="2">
                                        <HeaderLabel size="md" bold uppercase>
                                            {variant}
                                        </HeaderLabel>
                                        <Badge text="soft" kind="primary"/>
                                    </Stack>
                                    <Paragraph size="small">
                                        Child components inherit variant=&quot;{variant}&quot; automatically from Panel.
                                    </Paragraph>
                                </Stack>
                            </Panel>
                        ))}
                    </Grid>

                    <Grid columns={3} gap="3">
                        {appearances.map((appearance) => (
                            <Panel
                                key={appearance}
                                appearance={appearance}
                                variant="primary"
                                padding="3"
                                radius="2"
                                shadow={appearance === "solid" ? "1" : "none"}
                            >
                                <Stack gap="1">
                                    <HeaderLabel size="small" bold uppercase>
                                        appearance=&quot;{appearance}&quot;
                                    </HeaderLabel>
                                    <Paragraph size="small" dim>
                                        Primary border/tint demonstration
                                    </Paragraph>
                                </Stack>
                            </Panel>
                        ))}
                    </Grid>
                </Section>
            </div>

            <Section
                title="Section — Collapsible & Header Actions"
                description="Structured titled panel with HeaderLabel, Paragraph description, action buttons, and optional collapse toggle."
                collapsible
                actions={
                    <Button
                        text={`Clicked ${hoverCount}`}
                        size="1"
                        variant="primary"
                        kind="primary"
                        onClick={() => setHoverCount((prev) => prev + 1)}
                    />
                }
            >
                <Stack direction="row" gap="3" wrap align="center">
                    <Badge icon="check" text="Collapsible body" variant="success"/>
                    <Divider orientation="vertical"/>
                    <Paragraph size="base" dim>
                        Click the chevron button in the top-right corner to collapse or expand this Section body.
                    </Paragraph>
                </Stack>
            </Section>

            <Section
                title="Stack & Divider — Flex Rows, Alignment & Separators"
                description="One-dimensional layout wrapper with token gaps, wrapping, justification, and vertical/horizontal dividers."
            >
                <Panel surface="2" padding="3" radius="2">
                    <Stack direction="row" align="center" justify="between" wrap gap="3">
                        <Stack direction="row" align="center" gap="2">
                            <Badge icon="info" text="Node A" variant="info"/>
                            <Divider orientation="vertical"/>
                            <Badge icon="success" text="Healthy" variant="success"/>
                        </Stack>
                        <Stack direction="row" align="center" gap="2">
                            <Button text="Inspect" size="1" kind="ghost"/>
                            <Button text="Deploy" size="1" variant="primary" kind="primary"/>
                        </Stack>
                    </Stack>
                </Panel>

                <Divider variant="warning" label="Warning Separator"/>

                <Panel surface="2" padding="3" radius="2" variant="danger" appearance="soft">
                    <Stack direction="row" align="center" justify="between" gap="3">
                        <Stack gap="1">
                            <HeaderLabel size="md" bold uppercase>
                                Danger Zone
                            </HeaderLabel>
                            <Paragraph size="small">
                                Nested soft Panel with inherited danger HeaderLabel and Paragraph colors.
                            </Paragraph>
                        </Stack>
                        <Button text="Purge" size="2" kind="primary"/>
                    </Stack>
                </Panel>
            </Section>

            <Section
                title="ScrollableContainer — Independent Scroll Regions"
                description="Transparent flex scroll wrapper for vertical, horizontal, or hidden-scrollbar overflow without adding Panel chrome."
            >
                <Grid columns={2} gap="3">
                    <Panel surface="2" padding="0" radius="2" overflow="hidden">
                        <div style={{height: "18rem", display: "flex", flexDirection: "column"}}>
                            <div style={{
                                padding: "var(--space-2) var(--space-3)",
                                borderBottom: "var(--border-width-2) solid var(--comp-border)"
                            }}>
                                <HeaderLabel size="small" bold uppercase>
                                    Vertical (thin scrollbar)
                                </HeaderLabel>
                            </div>
                            <ScrollableContainer padding="2" gap="1">
                                {Array.from({length: 14}, (_, idx) => (
                                    <Panel key={idx} surface="3" padding="2" radius="3">
                                        <Paragraph size="small">Scrollable Row #{idx + 1}</Paragraph>
                                    </Panel>
                                ))}
                            </ScrollableContainer>
                        </div>
                    </Panel>

                    <Panel surface="2" padding="0" radius="2" overflow="hidden">
                        <div style={{height: "18rem", display: "flex", flexDirection: "column"}}>
                            <div style={{
                                padding: "var(--space-2) var(--space-3)",
                                borderBottom: "var(--border-width-2) solid var(--comp-border)"
                            }}>
                                <HeaderLabel size="small" bold uppercase>
                                    Horizontal (direction=&quot;horizontal&quot;)
                                </HeaderLabel>
                            </div>
                            <ScrollableContainer direction="horizontal" padding="3" gap="2">
                                {Array.from({length: 10}, (_, idx) => (
                                    <div key={idx} style={{width: "12rem", flexShrink: 0}}>
                                        <Panel surface="3" padding="3" radius="3">
                                            <HeaderLabel size="small" bold uppercase>
                                                Tile {idx + 1}
                                            </HeaderLabel>
                                            <Paragraph size="small" dim>
                                                Horizontal item
                                            </Paragraph>
                                        </Panel>
                                    </div>
                                ))}
                            </ScrollableContainer>
                        </div>
                    </Panel>
                </Grid>
            </Section>

            <Section
                title="PageContainer — Centered Max-Width Presets"
                description="Demonstrates PageContainer maxWidth='sm' (64rem) nested inside full page layout."
            >
                <Panel surface="2" padding="3" radius="2">
                    <PageContainer maxWidth="sm" padding="3" gap="2">
                        <Panel surface="3" padding="3" radius="2" shadow="1">
                            <HeaderLabel size="md" align="center" bold uppercase variant="info">
                                maxWidth=&quot;sm&quot; (64rem centered)
                            </HeaderLabel>
                            <Paragraph size="small" align="center" dim>
                                Ideal for focused forms, login screens, or compact settings views.
                            </Paragraph>
                        </Panel>
                    </PageContainer>
                </Panel>
            </Section>
        </PageContainer>
    );
};
