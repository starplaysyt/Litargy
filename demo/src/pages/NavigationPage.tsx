import {
    type AccessProfilePresetId,
    accessProfilePresets,
    Badge,
    Button,
    Divider,
    Grid,
    HeaderLabel,
    InputLabel,
    type NavigationBehaviorPresetId,
    navigationBehaviorPresets,
    Panel,
    Paragraph,
    Section,
    Stack,
    TextInput,
    useActiveNavItem,
    useNavigation,
    useSafeNavigate,
    useUnsavedChanges
} from "litargy";
import {useState} from "react";
import {useParams} from "react-router-dom";

const accessPresetKeys: AccessProfilePresetId[] = ["guest", "viewer", "editor", "admin"];
const behaviorPresetKeys: NavigationBehaviorPresetId[] = [
    "standard",
    "rbac-hidden",
    "rbac-locked",
    "strict-exact"
];

/** Nested sub-page rendered under `/navigation/details/:sectionId` or `/navigation/settings` to demonstrate parent nav pattern matching. */
export const NavigationSubPage = ({mode}: { mode: "details" | "settings" }) => {
    const {sectionId} = useParams();
    const {activeTrail, activeSection} = useActiveNavItem();
    const {navigate} = useSafeNavigate();

    return (
        <Stack gap="4">
            <Section
                title={mode === "details" ? `Sub-page: Details (${sectionId ?? "root"})` : "Sub-page: Navigation Settings"}
                description="Notice how the parent Navigation item remains active in TopBar and Sidebar via matchPatterns and nested children."
                actions={<Badge icon="check" text={`Section: ${activeSection?.label ?? "None"}`} variant="success"/>}
            >
                <Stack gap="3">
                    <Panel surface="2" padding="3" radius="2">
                        <Stack gap="1">
                            <HeaderLabel size="small" dim uppercase>
                                Active Breadcrumb Trail (useActiveNavItem)
                            </HeaderLabel>
                            <Paragraph size="base" bold>
                                {activeTrail.map((item) => `${item.label} (${item.to ?? "*"})`).join("  ->  ") || "No match"}
                            </Paragraph>
                        </Stack>
                    </Panel>

                    <Stack direction="row" wrap gap="2">
                        <Button
                            text="Back to /navigation"
                            kind="primary"
                            variant="primary"
                            onClick={() => navigate("/navigation")}
                        />
                        <Button
                            text="Visit /navigation/details/beta"
                            onClick={() => navigate("/navigation/details/beta")}
                        />
                        <Button
                            text="Visit /navigation/settings"
                            onClick={() => navigate("/navigation/settings")}
                        />
                    </Stack>
                </Stack>
            </Section>
        </Stack>
    );
};

/** Protected admin-only page rendered under `/admin` to demonstrate role-based access gating. */
export const AdminDemoPage = () => {
    const {access} = useNavigation();

    return (
        <Section
            title="Admin Console (Protected Page)"
            description="Accessible only when AccessContext includes the 'admin' role."
            variant="primary"
            appearance="soft"
            actions={<Badge icon="star" text={`Roles: ${access.roles.join(", ")}`} variant="primary"/>}
        >
            <Paragraph size="base">
                Welcome to the protected Admin route. Try switching the active access profile back
                to &quot;guest&quot; or &quot;viewer&quot; on /navigation or in the header to test live route
                protection.
            </Paragraph>
        </Section>
    );
};

/** Interactive showcase page for SYS_Navigation: pattern matching, RBAC presets, runtime mutations, unsaved changes, and 404 redirect. */
export const NavigationPage = () => {
    const {
        access,
        policy,
        nodes,
        applyAccessPreset,
        applyBehaviorPreset,
        updateNode,
        addNode,
        removeNode,
        resetNavigation,
        hasUnsavedChanges
    } = useNavigation();
    const {navigate, redirect} = useSafeNavigate();
    const {activeTrail} = useActiveNavItem();

    const [draftText, setDraftText] = useState("");
    const [forceDirty, setForceDirty] = useState(false);
    const [customLabel, setCustomLabel] = useState("Inputs & Forms");
    const [customBadge, setCustomBadge] = useState("Live");
    const [addedDynamic, setAddedDynamic] = useState(false);

    const isDirty = forceDirty || draftText.trim().length > 0;
    useUnsavedChanges(
        isDirty,
        "You have unsaved draft text on the Navigation playground. Discard changes and leave?"
    );

    const isCurrentAccessPreset = (presetId: AccessProfilePresetId) => {
        const target = accessProfilePresets[presetId];
        return (
            access.isAuthenticated === target.isAuthenticated &&
            access.roles.join(",") === target.roles.join(",")
        );
    };

    const isCurrentBehaviorPreset = (presetId: NavigationBehaviorPresetId) => {
        const target = navigationBehaviorPresets[presetId];
        return (
            policy.deniedMode === target.deniedMode &&
            policy.exactMatchDefault === target.exactMatchDefault
        );
    };

    return (
        <Stack gap="4">
            <Section
                title="1. Access Profiles & Behavior Presets (Runtime RBAC)"
                description="Switch active user roles and navigation policies on the fly. Notice the 'Admin' item in TopBar/Sidebar appearing, locking, or hiding."
                actions={
                    <Badge
                        icon={access.isAuthenticated ? "check" : "warning"}
                        text={access.isAuthenticated ? access.roles.join(", ") || "auth" : "guest"}
                        variant={access.roles.includes("admin") ? "primary" : "info"}
                    />
                }
            >
                <Stack gap="3">
                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" dim uppercase>
                            Access Profile:
                        </HeaderLabel>
                        {accessPresetKeys.map((presetId) => (
                            <Button
                                key={presetId}
                                text={presetId}
                                size="1"
                                kind={isCurrentAccessPreset(presetId) ? "primary" : "default"}
                                variant={isCurrentAccessPreset(presetId) ? "primary" : "secondary"}
                                onClick={() => applyAccessPreset(presetId)}
                            />
                        ))}
                    </Stack>

                    <Stack direction="row" wrap align="center" gap="2">
                        <HeaderLabel size="small" dim uppercase>
                            Behavior Preset:
                        </HeaderLabel>
                        {behaviorPresetKeys.map((presetId) => (
                            <Button
                                key={presetId}
                                text={presetId}
                                size="1"
                                kind={isCurrentBehaviorPreset(presetId) ? "primary" : "default"}
                                variant={isCurrentBehaviorPreset(presetId) ? "info" : "secondary"}
                                onClick={() => applyBehaviorPreset(presetId)}
                            />
                        ))}
                    </Stack>

                    <Paragraph size="small" dim>
                        Active permissions: [{access.permissions.join(", ") || "none"}] ·
                        deniedMode: {policy.deniedMode} · exactMatchDefault: {String(policy.exactMatchDefault)}
                    </Paragraph>

                    <Stack direction="row" wrap gap="2">
                        <Button
                            text="Navigate to /admin (Protected)"
                            variant="warning"
                            onClick={() => navigate("/admin")}
                        />
                    </Stack>
                </Stack>
            </Section>

            <Section
                title="2. Sub-Page Pattern Matching (TopBar & Sidebar Active Trail)"
                description="Open nested sub-pages; Navigation stays highlighted in TopBar and Sidebar via matchPatterns ['/navigation/*'] and child route matching."
            >
                <Stack gap="3">
                    <Panel surface="2" padding="3" radius="2">
                        <Paragraph size="small">
                            Current activeTrail: {activeTrail.map((n) => n.label).join(" > ") || "none"}
                        </Paragraph>
                    </Panel>

                    <Stack direction="row" wrap gap="2">
                        <Button
                            text="Open /navigation/details/alpha"
                            kind="primary"
                            variant="primary"
                            onClick={() => navigate("/navigation/details/alpha")}
                        />
                        <Button
                            text="Open /navigation/settings"
                            onClick={() => navigate("/navigation/settings")}
                        />
                    </Stack>
                </Stack>
            </Section>

            <Section
                title="3. Unsaved Changes Guard & Safe Redirect -> 404"
                description="Type below or toggle dirty state, then try clicking any TopBar/Sidebar link or programmatic navigate/redirect button."
                actions={
                    <Badge
                        icon={hasUnsavedChanges ? "warning" : "check"}
                        text={hasUnsavedChanges ? "Unsaved Changes" : "Clean"}
                        variant={hasUnsavedChanges ? "warning" : "success"}
                    />
                }
            >
                <Grid columns="auto-fit" minChildWidth="26rem" gap="4">
                    <InputLabel
                        label="UNSAVED DRAFT INPUT"
                        tag={isDirty ? "required" : undefined}
                    >
                        <TextInput
                            value={draftText}
                            placeholder="Type anything to mark page dirty..."
                            onChange={setDraftText}
                        />
                    </InputLabel>

                    <Stack gap="2" justify="end">
                        <Stack direction="row" wrap gap="2">
                            <Button
                                text={forceDirty ? "Clear Dirty Flag" : "Force Dirty Flag"}
                                variant={isDirty ? "warning" : "secondary"}
                                onClick={() => {
                                    if (isDirty) {
                                        setDraftText("");
                                        setForceDirty(false);
                                    } else {
                                        setForceDirty(true);
                                    }
                                }}
                            />
                            <Button
                                text="Test Missing Redirect (/broken-url)"
                                variant="danger"
                                onClick={() => redirect("/broken-url")}
                            />
                        </Stack>
                        <Paragraph size="small" dim>
                            redirect(&quot;/broken-url&quot;) automatically forwards missing routes
                            to {policy.notFoundPath} after passing any unsaved-changes check.
                        </Paragraph>
                    </Stack>
                </Grid>
            </Section>

            <Section
                title="4. Live Runtime Navigation Mutations"
                description="Modify labels, badges, visibility, or inject brand-new pages & routes into NavigationProvider while the app is running."
            >
                <Grid columns="auto-fit" minChildWidth="24rem" gap="3">
                    <InputLabel label="RENAME 'INPUTS' NAV ITEM">
                        <TextInput value={customLabel} onChange={setCustomLabel}/>
                    </InputLabel>
                    <InputLabel label="BADGE TEXT FOR 'INPUTS'">
                        <TextInput value={customBadge} onChange={setCustomBadge}/>
                    </InputLabel>
                </Grid>

                <Stack direction="row" wrap gap="2">
                    <Button
                        text="Apply Label & Badge"
                        kind="primary"
                        variant="primary"
                        onClick={() =>
                            updateNode("inputs", {
                                label: customLabel || "Inputs",
                                badge: customBadge || undefined,
                                badgeVariant: "info"
                            })
                        }
                    />
                    <Button
                        text={
                            addedDynamic
                                ? "Remove Dynamic '/runtime-page'"
                                : "Add Dynamic '/runtime-page'"
                        }
                        variant="info"
                        onClick={() => {
                            if (addedDynamic) {
                                removeNode("runtime-page");
                                setAddedDynamic(false);
                            } else {
                                addNode({
                                    id: "runtime-page",
                                    label: "Runtime Page",
                                    to: "/runtime-page",
                                    icon: "star",
                                    badge: "Dynamic",
                                    badgeVariant: "success",
                                    placement: "both",
                                    group: "Structure",
                                    element: (
                                        <Section
                                            title="Dynamically Registered Page"
                                            description="This route and menu item did not exist at startup; both were injected via addNode() at runtime."
                                            variant="success"
                                            appearance="soft"
                                        >
                                            <Button
                                                text="Back to Navigation Playground"
                                                kind="primary"
                                                variant="primary"
                                                onClick={() => navigate("/navigation")}
                                            />
                                        </Section>
                                    )
                                });
                                setAddedDynamic(true);
                            }
                        }}
                    />
                    <Button
                        text="Reset All Navigation State"
                        kind="ghost"
                        variant="danger"
                        onClick={() => {
                            setDraftText("");
                            setForceDirty(false);
                            setAddedDynamic(false);
                            setCustomLabel("Inputs & Forms");
                            setCustomBadge("Live");
                            resetNavigation();
                        }}
                    />
                </Stack>

                <Divider/>

                <Paragraph size="small" dim>
                    Registered top-level navigation nodes: {nodes.length}
                </Paragraph>
            </Section>
        </Stack>
    );
};
