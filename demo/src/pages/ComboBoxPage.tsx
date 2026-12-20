import {
    ComboBox,
    createFullDataProvider,
    createPagedDataProvider,
    FloatingList,
    InputLabel,
    type Variant,
    useArrayDataProvider
} from "litargy";
import {useMemo, useState} from "react";

type Region = { code: string; name: string };
type Role = { id: number; name: string };

const variants: Variant[] = [
    "inherit",
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

const panelStyle = {
    display: "grid",
    gap: "var(--gap-3)",
    padding: "var(--space-4)",
    backgroundColor: "var(--color-panel)",
    border: "var(--border-width-2) solid var(--color-border)",
    borderRadius: "var(--corner-radius-1)"
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const regions: Region[] = [
    {code: "us-east-1", name: "US East (N. Virginia)"},
    {code: "us-west-2", name: "US West (Oregon)"},
    {code: "eu-central-1", name: "Europe (Frankfurt)"},
    {code: "eu-west-1", name: "Europe (Ireland)"},
    {code: "ap-southeast-1", name: "Asia Pacific (Singapore)"}
];
const roles: Role[] = Array.from({length: 96}, (_, index) => ({
    id: index + 1,
    name: `${["Administrator", "Editor", "Analyst", "Reviewer"][index % 4]} ${String(index + 1).padStart(2, "0")}`
}));
const emptyRegions: Region[] = [];

/** Showcase page for generic items, provider-backed loading, selection indices, and paged scrolling. */
export const ComboBoxPage = () => {
    const regionProvider = useMemo(() => createFullDataProvider<readonly Region[]>(async () => {
        await delay(450);
        return regions;
    }), []);
    const errorProvider = useMemo(() => createFullDataProvider<readonly Region[]>(async () => {
        await delay(350);
        throw new Error("Upstream error: failed to load regions");
    }), []);
    const emptyProvider = useArrayDataProvider(emptyRegions);
    const pagedRoleProvider = useMemo(() => createPagedDataProvider<Role, string, number>({
        pageSize: 16,
        getQueryKey: (query) => query.trim().toLocaleLowerCase(),
        fetchPage: async ({query, cursor, limit}) => {
            await delay(180);
            const normalized = query.trim().toLocaleLowerCase();
            const matches = roles.filter((role) => role.name.toLocaleLowerCase().includes(normalized));
            const start = cursor ?? 0;
            const items = matches.slice(start, start + limit);
            const next = start + items.length;
            return {
                items,
                nextCursor: next < matches.length ? next : null,
                total: matches.length
            };
        }
    }), []);

    const [region, setRegion] = useState("Europe (Frankfurt)");
    const [regionIndex, setRegionIndex] = useState<number | undefined>(2);
    const [regionCode, setRegionCode] = useState<string | undefined>("eu-central-1");
    const [regionLeave, setRegionLeave] = useState("—");
    const [roleText, setRoleText] = useState("");
    const [roleIndex, setRoleIndex] = useState<number | undefined>();
    const [selectedRole, setSelectedRole] = useState<Role | undefined>();
    const [standalonePick, setStandalonePick] = useState("Option B");

    const clearRegionSelection = (index: number | undefined) => {
        setRegionIndex(index);
        if (index === undefined) setRegionCode(undefined);
    };
    const clearRoleSelection = (index: number | undefined) => {
        setRoleIndex(index);
        if (index === undefined) setSelectedRole(undefined);
    };

    return (
        <div style={{paddingTop: "var(--space-4)", display: "grid", gap: "var(--gap-4)"}}>
            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Generic ComboBox (Full Provider + Selection)
                </h2>
                <span className="font-dim">Type to filter the loaded array by its display text, or choose an item. The input value stays a string; selection reports the visible index and original record.</span>
                <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))", gap: "var(--gap-4)"}}>
                    <InputLabel label="REGION (OBJECT ITEMS)" tag="required">
                        <ComboBox<Region>
                            dataProvider={regionProvider}
                            getItemText={(regionItem) => regionItem.name}
                            value={region}
                            selectedIndex={regionIndex}
                            placeholder="Type or select a region"
                            onChange={setRegion}
                            onSelectedIndexChange={clearRegionSelection}
                            onSelect={(index, item) => {
                                setRegionIndex(index);
                                setRegionCode(item.code);
                            }}
                            onLeave={(next) => setRegionLeave(next || "(empty)")}
                        />
                    </InputLabel>

                    <InputLabel label="PAGED ROLES (SCROLL TO LOAD MORE)">
                        <ComboBox<Role>
                            dataProvider={pagedRoleProvider}
                            getItemText={(roleItem) => roleItem.name}
                            value={roleText}
                            selectedIndex={roleIndex}
                            placeholder="Search 96 roles"
                            onChange={setRoleText}
                            onSelectedIndexChange={clearRoleSelection}
                            onSelect={(index, item) => {
                                setRoleIndex(index);
                                setSelectedRole(item);
                            }}
                        />
                    </InputLabel>

                    <InputLabel label="PROVIDER ERROR">
                        <ComboBox<Region>
                            dataProvider={errorProvider}
                            getItemText={(regionItem) => regionItem.name}
                            placeholder="Open to see the provider error"
                        />
                    </InputLabel>

                    <InputLabel label="EMPTY ARRAY">
                        <ComboBox<Region>
                            dataProvider={emptyProvider}
                            getItemText={(regionItem) => regionItem.name}
                            placeholder="No options available"
                        />
                    </InputLabel>

                    <InputLabel label="READONLY COMBOBOX" tag="readonly">
                        <ComboBox<Region>
                            dataProvider={regionProvider}
                            getItemText={(regionItem) => regionItem.name}
                            defaultValue="Locked value"
                            readOnly
                        />
                    </InputLabel>

                    <InputLabel label="DISABLED COMBOBOX">
                        <ComboBox<Region>
                            dataProvider={regionProvider}
                            getItemText={(regionItem) => regionItem.name}
                            placeholder="Unavailable"
                            disabled
                        />
                    </InputLabel>
                </div>

                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-4)"}}>
                    <span className="font-dim">Region code from selected object: {regionCode ?? "(not selected)"}</span>
                    <span className="font-dim">Region index: {regionIndex ?? "(none)"}</span>
                    <span className="font-dim">Region onLeave: {regionLeave}</span>
                    <span className="font-dim">Selected role: {selectedRole ? `${selectedRole.name} (id ${selectedRole.id}, visible index ${roleIndex})` : "(none)"}</span>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    FloatingList Standalone (loading / error / success + initialSelected)
                </h2>
                <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(24rem, 1fr))", gap: "var(--gap-3)"}}>
                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
                        <span className="font-dim-uppercase">stage=&quot;loading&quot;</span>
                        <FloatingList stage="loading" values={[]} variant="primary"/>
                    </div>
                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
                        <span className="font-dim-uppercase">stage=&quot;error&quot;</span>
                        <FloatingList stage="error" values="Connection timed out after 20s"/>
                    </div>
                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
                        <span className="font-dim-uppercase">stage=&quot;success&quot; (picked: {standalonePick})</span>
                        <FloatingList stage="success" values={["Option A", "Option B", "Option C", "Option D"]}
                                      initialSelected="Option B" variant="info" onSelect={setStandalonePick}/>
                    </div>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    All Color Variants (ComboBox + Inherited Portal FloatingList)
                </h2>
                <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))", gap: "var(--gap-3)"}}>
                    {variants.map((variant) => (
                        <InputLabel key={variant} label={`VARIANT: ${variant}`} variant={variant}>
                            <ComboBox<Region>
                                dataProvider={regionProvider}
                                getItemText={(regionItem) => regionItem.name}
                                defaultValue="Europe (Frankfurt)"
                                placeholder={`Select (${variant})`}
                            />
                        </InputLabel>
                    ))}
                </div>
            </section>
        </div>
    );
};
