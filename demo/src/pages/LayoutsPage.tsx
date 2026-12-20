import {
    AppShell,
    Badge,
    Button,
    Divider,
    Grid,
    HeaderLabel,
    type LayoutPreset,
    LayoutProvider,
    NavItem,
    type NavItemConfig,
    Panel,
    Paragraph,
    Section,
    Sidebar,
    type SidebarResponsiveMode,
    Stack,
    TopBar,
    useLayout,
    type Variant
} from "litargy";
import {useState} from "react";

const presets: { id: LayoutPreset; title: string; summary: string }[] = [
    {
        id: "top-nav",
        title: "TopNavLayout",
        summary: "Sticky horizontal TopBar + centered PageContainer + React Router Outlet."
    },
    {
        id: "sidebar",
        title: "SidebarLayout",
        summary: "Collapsible vertical Sidebar rail + mobile drawer + optional header + Outlet."
    },
    {
        id: "combined",
        title: "Combined Shell",
        summary: "Both horizontal TopBar routes and grouped Sidebar navigation working together."
    },
    {
        id: "minimal",
        title: "MinimalLayout",
        summary: "Focused centered container without persistent navigation chrome."
    }
];

const sampleNavItems: NavItemConfig[] = [
    {label: "Dashboard", to: "/layouts", icon: "menu", badge: "3", badgeVariant: "primary"},
    {label: "Components", icon: "star", badge: "New", badgeVariant: "info"},
    {label: "Audit Log", icon: "info"},
    {label: "Alerts", icon: "warning", badge: "2", badgeVariant: "danger"}
];

const variants: Variant[] = [
    "inherit",
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

const CappedSidebarPreview = () => {
    const {sidebarMode, sidebarModeOverride, setSidebarModeOverride} = useLayout();
    return <Stack gap="2">
        <Stack direction="row" wrap gap="2" align="center">
            <Badge text={`Resolved: ${sidebarMode}`} variant="info"/>
            {(["auto", "full", "compact", "hidden"] as const).map((mode) => <Button key={mode} text={mode} size="1"
                                                                                    kind={sidebarModeOverride === mode ? "primary" : "default"}
                                                                                    onClick={() => setSidebarModeOverride(mode)}/>)}
        </Stack>
        <Panel surface="2" padding="0" radius="2" overflow="hidden">
            <div style={{height: "28rem", display: "flex", flexDirection: "column"}}>
                <AppShell className="embedded-shell" scrollMode="page" pageTransition="none"
                          header={<TopBar title="Capped Sidebar" showMenuButton sticky={false}/>}
                          sidebar={<Sidebar items={sampleNavItems} header="Navigation"/>}>
                    <div style={{padding: "var(--space-4)"}}><Paragraph size="small">Resize the browser: auto is capped
                        at compact, while narrow screens use the hidden drawer. Manual overrides bypass the
                        cap.</Paragraph></div>
                </AppShell>
            </div>
        </Panel>
    </Stack>;
};

/** Showcase page demonstrating SYS_Layouts, useLayout() state controls, AppShell custom sidebar slots, TopBar, Sidebar, and NavItem. */
export const LayoutsPage = () => {
    const {
        preset,
        setPreset,
        sidebarMode,
        sidebarModeOverride,
        setSidebarModeOverride,
        sidebarOverlayOpen,
        toggleSidebarOverlay,
        sidebarCollapsed
    } = useLayout();

    const [maxAutoMode, setMaxAutoMode] = useState<SidebarResponsiveMode>("compact");
    const [customSidebarCollapsed, setCustomSidebarCollapsed] = useState(false);
    const [activeMockRoute, setActiveMockRoute] = useState("overview");

    return (
        <Stack gap="4">
            <Section
                title="Live App Shell Preset & useLayout() Controls"
                description="Switch the active React Router <Outlet /> shell around the entire demo app or control sidebar state via useLayout()."
                actions={<Badge icon="star" text={`Active: ${preset}`} variant="primary"/>}
            >
                <Grid columns="auto-fit" minChildWidth="22rem" gap="3">
                    {presets.map((item) => {
                        const isSelected = preset === item.id;
                        return (
                            <Panel
                                key={item.id}
                                surface="2"
                                appearance={isSelected ? "soft" : "solid"}
                                variant={isSelected ? "primary" : "inherit"}
                                padding="3"
                                radius="2"
                                hoverable
                            >
                                <Stack gap="2">
                                    <Stack direction="row" align="center" justify="between" gap="2">
                                        <HeaderLabel size="md" bold uppercase>
                                            {item.title}
                                        </HeaderLabel>
                                        <Button
                                            text={isSelected ? "Active" : "Apply"}
                                            size="1"
                                            kind={isSelected ? "primary" : "default"}
                                            variant={isSelected ? "primary" : "secondary"}
                                            onClick={() => setPreset(item.id)}
                                        />
                                    </Stack>
                                    <Paragraph size="small" dim>
                                        {item.summary}
                                    </Paragraph>
                                </Stack>
                            </Panel>
                        );
                    })}
                </Grid>

                <Divider label="3-State Adaptive Sidebar Mode & LayoutContext Actions"/>

                <Stack gap="2">
                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" dim uppercase>
                            Sidebar Mode Override:
                        </HeaderLabel>
                        {(["auto", "full", "compact", "hidden"] as (SidebarResponsiveMode | "auto")[]).map(
                            (modeOption) => (
                                <Button
                                    key={modeOption}
                                    text={modeOption}
                                    size="1"
                                    kind={sidebarModeOverride === modeOption ? "primary" : "default"}
                                    variant={sidebarModeOverride === modeOption ? "info" : "secondary"}
                                    onClick={() => setSidebarModeOverride(modeOption)}
                                />
                            )
                        )}
                        <Badge text={`Resolved: ${sidebarMode}`} variant="info"/>
                    </Stack>

                    <Stack direction="row" wrap align="center" gap="3">
                        <Button
                            icon="menu"
                            text={sidebarOverlayOpen ? "Close Sidebar Overlay" : "Open Sidebar Overlay"}
                            size="2"
                            onClick={toggleSidebarOverlay}
                            disabled={
                                (preset !== "sidebar" && preset !== "combined") ||
                                sidebarMode === "full"
                            }
                        />
                        <Paragraph size="small" dim>
                            mode: {sidebarMode} · overlayOpen: {String(sidebarOverlayOpen)} ·
                            sidebarCollapsed: {String(sidebarCollapsed)}
                        </Paragraph>
                    </Stack>
                </Stack>
            </Section>

            <Section title="Maximum automatic sidebar mode"
                     description="The cap affects auto only; responsive behavior uses the browser viewport, not this preview's width.">
                <Stack gap="3">
                    <Stack direction="row" wrap gap="2" align="center">
                        <HeaderLabel size="small" uppercase>Auto mode cap:</HeaderLabel>
                        {(["full", "compact", "hidden"] as const).map((mode) => <Button key={mode} text={mode} size="1"
                                                                                        kind={maxAutoMode === mode ? "primary" : "default"}
                                                                                        onClick={() => setMaxAutoMode(mode)}/>)}
                    </Stack>
                    <LayoutProvider maxAutoSidebarMode={maxAutoMode}>
                        <CappedSidebarPreview/>
                    </LayoutProvider>
                </Stack>
            </Section>

            <Section
                title="Pluggable Custom Sidebar Slot inside AppShell"
                description="AppShell accepts any custom user-built sidebar ReactNode alongside its built-in Sidebar component."
            >
                <Panel surface="2" padding="0" radius="2" overflow="hidden">
                    <div style={{height: "34rem", display: "flex", flexDirection: "column"}}>
                        <LayoutProvider defaultSidebarMode="full">
                            <AppShell
                                className="embedded-shell"
                                scrollMode="page"
                                pageTransition="none"
                                header={
                                    <TopBar
                                        title="Workspace Shell"
                                        sticky={false}
                                        actions={<Badge icon="check" text="Online" variant="success"/>}
                                    />
                                }
                                sidebar={
                                    <Sidebar
                                        collapsed={customSidebarCollapsed}
                                        onToggleCollapse={() => setCustomSidebarCollapsed((prev) => !prev)}
                                        header={
                                            <HeaderLabel size="small" bold uppercase variant="info">
                                                Custom Slot
                                            </HeaderLabel>
                                        }
                                        footer={
                                            <Paragraph size="small" dim>
                                                v0.1.0 · Pluggable
                                            </Paragraph>
                                        }
                                    >
                                        <Stack gap="1">
                                            {[
                                                {id: "overview", label: "Overview", icon: "menu" as const},
                                                {id: "metrics", label: "Metrics", icon: "info" as const, badge: "Live"},
                                                {
                                                    id: "incidents",
                                                    label: "Incidents",
                                                    icon: "warning" as const,
                                                    badge: "1"
                                                }
                                            ].map((entry) => (
                                                <NavItem
                                                    key={entry.id}
                                                    label={entry.label}
                                                    icon={entry.icon}
                                                    badge={entry.badge}
                                                    badgeVariant={entry.id === "incidents" ? "danger" : "info"}
                                                    orientation="vertical"
                                                    collapsed={customSidebarCollapsed}
                                                    active={activeMockRoute === entry.id}
                                                    onClick={() => setActiveMockRoute(entry.id)}
                                                />
                                            ))}
                                        </Stack>
                                    </Sidebar>
                                }
                            >
                                <div style={{padding: "var(--space-4)"}}>
                                    <Stack gap="2">
                                        <HeaderLabel size="lg" bold uppercase>
                                            Selected View: {activeMockRoute}
                                        </HeaderLabel>
                                        <Paragraph size="base" dim>
                                            This embedded AppShell demonstrates how user-configured Sidebar modules plug
                                            directly into the sidebar slot while keeping main Outlet content
                                            independent.
                                        </Paragraph>
                                    </Stack>
                                </div>
                            </AppShell>
                        </LayoutProvider>
                    </div>
                </Panel>
            </Section>

            <Section
                title="NavItem — Variants & Orientations"
                description="Route-aware navigation items supporting active highlighting, icons, badges, and all 7 color variants."
            >
                <Stack direction="row" wrap gap="2">
                    {variants.map((variant) => (
                        <NavItem
                            key={variant}
                            label={variant}
                            icon="star"
                            badge="1"
                            badgeVariant={variant}
                            active
                            variant={variant}
                        />
                    ))}
                </Stack>

                <Divider/>

                <Panel surface="2" padding="2" radius="2">
                    <Stack direction="row" wrap gap="2">
                        {sampleNavItems.map((item, index) => (
                            <NavItem
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                badge={item.badge}
                                badgeVariant={item.badgeVariant}
                                active={index === 0}
                            />
                        ))}
                    </Stack>
                </Panel>
            </Section>
        </Stack>
    );
};
