import clsx from "clsx";
import {
    accessProfilePresets,
    Button,
    defineNavigation,
    HeaderLabel,
    Icon,
    type IconSize,
    type IconToken,
    type LayoutPreset,
    LayoutProvider,
    MinimalLayout,
    NavigationProvider,
    type NavigationRouteNode,
    NavigationRoutes,
    PageContainer,
    Panel,
    Paragraph,
    ScrollableContainer,
    SidebarLayout,
    Stack,
    TopNavLayout,
    useLayout,
    type Variant
} from "litargy";
import {BadgesPage} from "./pages/BadgesPage";
import {ButtonsPage} from "./pages/ButtonsPage";
import {ColorsPage} from "./pages/ColorsPage";
import {ComboBoxPage} from "./pages/ComboBoxPage";
import {ContainersPage} from "./pages/ContainersPage";
import {DateTimePage} from "./pages/DateTimePage";
import {DataProvidersPage} from "./pages/DataProvidersPage";
import {InputsPage} from "./pages/InputsPage";
import {HotkeysPage} from "./pages/HotkeysPage";
import {LayoutsPage} from "./pages/LayoutsPage";
import {ModalsPage} from "./pages/ModalsPage";
import {AdminDemoPage, NavigationPage, NavigationSubPage} from "./pages/NavigationPage";
import {SegmentedControlPage} from "./pages/SegmentedControlPage";
import {SelectionControlsPage} from "./pages/SelectionControlsPage";
import {SplitPanelPage} from "./pages/SplitPanelPage";
import {TablesPage} from "./pages/TablesPage";
import {TokensPage} from "./pages/TokensPage";
import {ToolBarPage} from "./pages/ToolBarPage";
import {TypographyPage} from "./pages/TypographyPage";
import {WorkspacePage} from "./pages/WorkspacePage";
import type {ReactNode} from "react";
import {VirtualTablePage} from "./pages/VirtualTablePage.tsx";

const withScrollPage = (node: ReactNode) => (
    <ScrollableContainer padding="5">
        <PageContainer maxWidth="lg" padding="0" gap="4">
            {node}
        </PageContainer>
    </ScrollableContainer>
);

const previewVariants: Variant[] = [
    "inherit",
    "primary",
    "secondary",
    "danger",
    "warning",
    "info",
    "success"
];

const previewIcons: IconToken[] = [
    "check",
    "close",
    "chevron-down",
    "info",
    "warning",
    "error",
    "search",
    "menu",
    "star",
    "missing-token"
];

const iconSizes: IconSize[] = ["1", "2", "3"];

const initialNavigationNodes: NavigationRouteNode[] = defineNavigation([
    {
        id: "overview",
        label: "Overview",
        to: "/",
        end: true,
        icon: "menu",
        group: "Primitives",
        placement: "both",
        element: withScrollPage(
            <section style={{display: "grid", gap: "var(--gap-3)"}}>
                <Paragraph size="base">
                    Scaffold ready. Global styles, .dark theme, Roboto Mono variable font, .variant-* layers,
                    SYS_Layouts, and SYS_Navigation are active.
                </Paragraph>
                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)"}}>
                    {previewVariants.map((variant) => (
                        <span
                            key={variant}
                            className={clsx(variant !== "inherit" && `variant-${variant}`, "font-small-uppercase")}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "var(--gap-1)",
                                padding: "var(--space-1) var(--space-2)",
                                borderRadius: "var(--corner-radius-3)",
                                backgroundColor: "var(--comp-soft)",
                                border: "var(--border-width-2) solid var(--comp-border)",
                                color: "var(--comp-text)"
                            }}
                        >
              <Icon icon="star" size="1"/>
                            {variant}
            </span>
                    ))}
                </div>
            </section>
        )
    },
    {
        id: "icons",
        label: "Icons",
        to: "/icons",
        icon: "star",
        group: "Primitives",
        placement: "both",
        element: withScrollPage(
            <section style={{display: "grid", gap: "var(--gap-4)"}}>
                <div>
                    <h2 className="font-base-uppercase" style={{margin: "0 0 var(--space-2)"}}>
                        Registry Tokens + Public Override + Fallback
                    </h2>
                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-3)"}}>
                        {previewIcons.map((token) => (
                            <div
                                key={token}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "var(--gap-2)",
                                    padding: "var(--space-2) var(--space-3)",
                                    backgroundColor: "var(--comp-surface)",
                                    border: "var(--border-width-2) solid var(--comp-border)",
                                    borderRadius: "var(--corner-radius-2)"
                                }}
                            >
                                <Icon icon={token} size="2"/>
                                <span className="font-small">{token}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="font-base-uppercase" style={{margin: "0 0 var(--space-2)"}}>
                        Variants (inherit / primary / secondary / danger / warning / info / success)
                    </h2>
                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-3)"}}>
                        {previewVariants.map((variant) => (
                            <div
                                key={variant}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "var(--gap-2)",
                                    padding: "var(--space-2) var(--space-3)",
                                    backgroundColor: "var(--comp-surface)",
                                    border: "var(--border-width-2) solid var(--comp-border)",
                                    borderRadius: "var(--corner-radius-2)"
                                }}
                            >
                                <Icon icon="star" size="2" variant={variant}/>
                                <Icon icon="check" size="2" variant={variant}/>
                                <Icon icon="warning" size="2" variant={variant}/>
                                <span className="font-small">{variant}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="font-base-uppercase" style={{margin: "0 0 var(--space-2)"}}>
                        Preset Sizes (1 / 2 / 3)
                    </h2>
                    <div style={{display: "flex", alignItems: "center", gap: "var(--gap-4)"}}>
                        {iconSizes.map((size) => (
                            <div
                                key={size}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "var(--gap-2)",
                                    padding: "var(--space-2)",
                                    backgroundColor: "var(--comp-surface)",
                                    border: "var(--border-width-2) solid var(--comp-border)",
                                    borderRadius: "var(--corner-radius-2)"
                                }}
                            >
                                <Icon icon="search" size={size}/>
                                <span className="font-small">size {size}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        )
    },
    {
        id: "badges",
        label: "Badges",
        to: "/badges",
        icon: "check",
        group: "Primitives",
        placement: "both",
        element: withScrollPage(<BadgesPage/>)
    },
    {
        id: "buttons",
        label: "Buttons",
        to: "/buttons",
        icon: "search",
        group: "Primitives",
        placement: "both",
        element: withScrollPage(<ButtonsPage/>)
    },
    {
        id: "inputs",
        label: "Inputs",
        to: "/inputs",
        icon: "info",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<InputsPage/>)
    },
    {
        id: "selection-controls",
        label: "Check & Toggle",
        to: "/controls",
        icon: "check",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<SelectionControlsPage/>)
    },
    {
        id: "segmented",
        label: "Segmented",
        to: "/segmented",
        icon: "menu",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<SegmentedControlPage/>)
    },
    {
        id: "combobox",
        label: "ComboBox",
        to: "/combobox",
        icon: "chevron-down",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<ComboBoxPage/>)
    },
    {
        id: "datetime",
        label: "Date & Time",
        to: "/datetime",
        icon: "calendar",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<DateTimePage/>)
    },
    {
        id: "colors",
        label: "Color Picker",
        to: "/colors",
        icon: "star",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<ColorsPage/>)
    },
    {
        id: "typography",
        label: "Typography",
        to: "/typography",
        icon: "info",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<TypographyPage/>)
    },
    {
        id: "containers",
        label: "Containers",
        to: "/containers",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<ContainersPage/>)
    },
    {
        id: "toolbar",
        label: "ToolBar",
        to: "/toolbar",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<ToolBarPage/>)
    },
    {
        id: "workspace",
        label: "Workspace",
        to: "/workspace",
        icon: "menu",
        badge: "Full",
        badgeVariant: "info",
        group: "Structure",
        placement: "both",
        element: <WorkspacePage/>
    },
    {
        id: "split",
        label: "SplitPanel",
        to: "/split",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<SplitPanelPage/>)
    },
    {
        id: "modals",
        label: "Modals",
        to: "/modals",
        icon: "info",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<ModalsPage/>)
    },
    {
        id: "hotkeys",
        label: "Hotkeys",
        to: "/hotkeys",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<HotkeysPage/>)
    },
    {
        id: "tables",
        label: "Tables",
        to: "/tables",
        icon: "menu",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<TablesPage/>)
    },
    {
        id: "data-providers",
        label: "Data Providers",
        to: "/data-providers",
        icon: "menu",
        group: "Inputs & Data",
        placement: "both",
        element: withScrollPage(<DataProvidersPage/>)
    },
    {
        id: "layouts",
        label: "Layouts",
        to: "/layouts",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: withScrollPage(<LayoutsPage/>)
    },
    {
        id: "navigation",
        label: "Navigation",
        to: "/navigation",
        icon: "star",
        badge: "New",
        badgeVariant: "primary",
        group: "Structure",
        placement: "both",
        matchPatterns: ["/navigation/*"],
        element: withScrollPage(<NavigationPage/>),
        children: [
            {
                id: "navigation-alpha",
                label: "Alpha Details",
                to: "/navigation/details/alpha",
                icon: "info",
                placement: "sidebar"
            },
            {
                id: "navigation-beta",
                label: "Beta Details",
                to: "/navigation/details/beta",
                icon: "star",
                placement: "sidebar"
            },
            {
                id: "navigation-settings",
                label: "Nav Settings",
                to: "/navigation/settings",
                icon: "menu",
                placement: "sidebar",
                element: withScrollPage(<NavigationSubPage mode="settings"/>)
            },
            {
                id: "navigation-details",
                label: "Section Details",
                to: "/navigation/details/:sectionId",
                placement: "hidden",
                element: withScrollPage(<NavigationSubPage mode="details"/>)
            }
        ]
    },
    {
        id: "admin",
        label: "Admin",
        to: "/admin",
        icon: "warning",
        badge: "RBAC",
        badgeVariant: "warning",
        group: "Restricted",
        placement: "both",
        access: {roles: ["admin"]},
        element: withScrollPage(<AdminDemoPage/>)
    },
    {
        id: "tokens",
        label: "Tokens",
        to: "/tokens",
        icon: "warning",
        group: "Primitives",
        placement: "both",
        element: withScrollPage(<TokensPage/>)
    },
    {
        id: "VirtualTable",
        label: "VirtualTable",
        to: "/virtualTable",
        icon: "menu",
        group: "Structure",
        placement: "both",
        element: <VirtualTablePage/>
    },
]);

const presetButtons: { id: LayoutPreset; label: string }[] = [
    {id: "top-nav", label: "TopNav"},
    {id: "sidebar", label: "Sidebar"},
    {id: "combined", label: "Combined"},
    {id: "minimal", label: "Minimal"}
];

const DemoLayoutShell = () => {
    const {preset, setPreset} = useLayout();

    const layoutSwitcher = (
        <Stack direction="row" align="center" gap="1">
            {presetButtons.map((option) => (
                <Button
                    key={option.id}
                    text={option.label}
                    size="1"
                    kind={preset === option.id ? "primary" : "ghost"}
                    variant={preset === option.id ? "primary" : "secondary"}
                    onClick={() => setPreset(option.id)}
                />
            ))}
        </Stack>
    );

    if (preset === "sidebar") {
        return (
            <SidebarLayout
                title="Litargy"
                brandTo="/"
                maxWidth="full"
                padding="0"
                sidebarHeader={
                    <HeaderLabel size="small" bold uppercase variant="primary">
                        Navigation
                    </HeaderLabel>
                }
                actions={layoutSwitcher}
            />
        );
    }

    if (preset === "combined") {
        return (
            <SidebarLayout
                title="Litargy"
                brandTo="/"
                maxWidth="full"
                padding="0"
                syncTopBar
                actions={layoutSwitcher}
            />
        );
    }

    if (preset === "minimal") {
        return (
            <MinimalLayout
                maxWidth="full"
                padding="0"
                header={
                    <Panel surface="1" padding="2" radius="0">
                        <Stack direction="row" align="center" justify="between" wrap gap="2">
                            <HeaderLabel size="small" bold uppercase>
                                Litargy Minimal Shell
                            </HeaderLabel>
                            {layoutSwitcher}
                        </Stack>
                    </Panel>
                }
            />
        );
    }

    return (
        <TopNavLayout
            title="Litargy"
            brandTo="/"
            maxWidth="full"
            padding="0"
            actions={layoutSwitcher}
        />
    );
};

/** Root demo application shell for Litargy design system showcase routes. */
export const App = () => {
    return (
        <LayoutProvider defaultPreset="top-nav">
            <NavigationProvider
                initialNodes={initialNavigationNodes}
                initialAccess={accessProfilePresets.viewer}
                behaviorPreset="rbac-locked"
            >
                <NavigationRoutes layout={<DemoLayoutShell/>}/>
            </NavigationProvider>
        </LayoutProvider>
    );
};


