import {ComboBox, FloatingList, InputLabel, type Variant} from "litargy";
import {useCallback, useState} from "react";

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

/** Showcase page displaying ComboBox, FloatingList stages, async onGetData states, validation, and all color variants. */
export const ComboBoxPage = () => {
    const [region, setRegion] = useState("eu-central-1");
    const [regionLeave, setRegionLeave] = useState("—");

    const [role, setRole] = useState("");
    const [roleError, setRoleError] = useState<string | undefined>(undefined);

    const [standalonePick, setStandalonePick] = useState("Option B");
    const [identifiedValue, setIdentifiedValue] = useState<string | number | undefined>(42);

    const fetchRegions = useCallback(async () => {
        await delay(500);
        return ["us-east-1", "us-west-2", "eu-central-1", "eu-west-1", "ap-southeast-1"];
    }, []);

    const fetchRoles = useCallback(async () => {
        await delay(400);
        return ["Admin", "Maintainer", "Developer", "Viewer"];
    }, []);

    const fetchErrorString = useCallback(async () => {
        await delay(500);
        return "Upstream error: failed to load options";
    }, []);

    const fetchEmpty = useCallback(async () => {
        await delay(400);
        return [] as string[];
    }, []);

    return (
        <div style={{paddingTop: "var(--space-4)", display: "grid", gap: "var(--gap-4)"}}>
            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    ComboBox (Async Loading, Prefix Search, Selection & Validation)
                </h2>
                <span className="font-dim">Type a prefix to load and filter options; a unique exact label resolves to its value on leave.</span>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-4)"
                    }}
                >
                    <InputLabel label="REGION (isInputAllowed=true)" tag="required">
                        <ComboBox
                            value={region}
                            placeholder="Type or select region"
                            onGetData={fetchRegions}
                            onChange={setRegion}
                            onLeave={(val) => setRegionLeave(val || "(empty)")}
                        />
                    </InputLabel>

                    <InputLabel label="ROLE (isInputAllowed=false)" tag="required" error={roleError}>
                        <ComboBox
                            value={role}
                            isInputAllowed={false}
                            placeholder="Select a role"
                            onGetData={fetchRoles}
                            onChange={(val) => {
                                setRole(val);
                                if (val !== "") setRoleError(undefined);
                            }}
                            onLeave={(val) => {
                                if (val.trim() === "") {
                                    setRoleError("Role selection is required");
                                }
                            }}
                        />
                    </InputLabel>

                    <InputLabel label="IDENTIFIED OPTIONS (STRING OR NUMBER ID)">
                        <ComboBox
                            optionsMode="objects"
                            value={identifiedValue}
                            placeholder="Type or select an option"
                            onGetData={async () => [{id: 42, label: "Teacher"}, {id: "student", label: "Student"}]}
                            onChange={setIdentifiedValue}
                        />
                    </InputLabel>

                    <InputLabel label="ERROR STRING FROM onGetData">
                        <ComboBox
                            placeholder="Open to trigger string error"
                            onGetData={fetchErrorString}
                        />
                    </InputLabel>

                    <InputLabel label="EMPTY ARRAY (AUTO-CLOSE)">
                        <ComboBox
                            placeholder="Open to receive []"
                            onGetData={fetchEmpty}
                        />
                    </InputLabel>

                    <InputLabel label="READONLY COMBOBOX" tag="readonly">
                        <ComboBox
                            defaultValue="Locked value"
                            readOnly
                            onGetData={fetchRegions}
                        />
                    </InputLabel>

                    <InputLabel label="DISABLED COMBOBOX">
                        <ComboBox
                            placeholder="Unavailable"
                            disabled
                            onGetData={fetchRegions}
                        />
                    </InputLabel>
                </div>

                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-4)"}}>
                    <span className="font-dim">Region: {region || "(empty)"}</span>
                    <span className="font-dim">Region onLeave: {regionLeave}</span>
                    <span className="font-dim">Role: {role || "(empty)"}</span>
                    <span className="font-dim">Identified value: {String(identifiedValue ?? "(empty)")}</span>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    FloatingList Standalone (loading / error / success + initialSelected)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(24rem, 1fr))",
                        gap: "var(--gap-3)"
                    }}
                >
                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
                        <span className="font-dim-uppercase">stage=&quot;loading&quot;</span>
                        <FloatingList stage="loading" values={[]} variant="primary"/>
                    </div>

                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
                        <span className="font-dim-uppercase">stage=&quot;error&quot;</span>
                        <FloatingList stage="error" values="Connection timed out after 20s"/>
                    </div>

                    <div style={{display: "grid", gap: "var(--gap-2)"}}>
            <span className="font-dim-uppercase">
              stage=&quot;success&quot; (picked: {standalonePick})
            </span>
                        <FloatingList
                            stage="success"
                            values={["Option A", "Option B", "Option C", "Option D"]}
                            initialSelected="Option B"
                            variant="info"
                            onSelect={setStandalonePick}
                        />
                    </div>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    All Color Variants (ComboBox + Inherited Portal FloatingList)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-3)"
                    }}
                >
                    {variants.map((variant) => (
                        <InputLabel key={variant} label={`VARIANT: ${variant}`} variant={variant}>
                            <ComboBox
                                defaultValue="eu-central-1"
                                placeholder={`Select (${variant})`}
                                onGetData={fetchRegions}
                            />
                        </InputLabel>
                    ))}
                </div>
            </section>
        </div>
    );
};
