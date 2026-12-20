import {FormatInput, InputLabel, NumberInput, TextArea, TextInput, type Variant} from "litargy";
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

const panelStyle = {
    display: "grid",
    gap: "var(--gap-3)",
    padding: "var(--space-4)",
    backgroundColor: "var(--color-panel)",
    border: "var(--border-width-2) solid var(--color-border)",
    borderRadius: "var(--corner-radius-1)"
};

/** Showcase page displaying InputLabel, TextInput, and NumberInput across variants, validation, tags, and delegates. */
export const InputsPage = () => {
    const [fullName, setFullName] = useState("");
    const [nameError, setNameError] = useState<string | undefined>(undefined);
    const [lastLeftName, setLastLeftName] = useState<string>("—");

    const [age, setAge] = useState<number | null>(24);
    const [lastLeftAge, setLastLeftAge] = useState<string>("24");
    const [price, setPrice] = useState<number | null>(19.5);

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState<string | undefined>(undefined);
    const [emailMatchState, setEmailMatchState] = useState<string>("not checked");

    const [hexColor, setHexColor] = useState("#FACC14");
    const [hexError, setHexError] = useState<string | undefined>(undefined);

    const [semver, setSemver] = useState("1.0.0");
    const [semverError, setSemverError] = useState<string | undefined>(undefined);

    const [notes, setNotes] = useState("Initial project notes.\nSupports multiline editing and autoGrow.");
    const [notesError, setNotesError] = useState<string | undefined>(undefined);

    const handleNameChange = (next: string) => {
        setFullName(next);
        if (next.trim() !== "") {
            setNameError(undefined);
        }
    };

    const handleNameLeave = (current: string) => {
        setLastLeftName(current === "" ? "(empty)" : current);
        if (current.trim() === "") {
            setNameError("Full name is required");
        }
    };

    return (
        <div style={{paddingTop: "var(--space-4)", display: "grid", gap: "var(--gap-4)"}}>
            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    InputLabel + TextInput & NumberInput (Validation, onChange, onLeave)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-4)"
                    }}
                >
                    <InputLabel label="FULL NAME" tag="required" error={nameError}>
                        <TextInput
                            value={fullName}
                            placeholder="Enter full name"
                            onChange={handleNameChange}
                            onLeave={handleNameLeave}
                        />
                    </InputLabel>

                    <InputLabel label="AGE (0..120 INT)" tag="required">
                        <NumberInput
                            value={age}
                            min={0}
                            max={120}
                            allowDecimal={false}
                            allowNegative={false}
                            placeholder="Enter age"
                            onChange={setAge}
                            onLeave={(val) => setLastLeftAge(val === null ? "null" : String(val))}
                        />
                    </InputLabel>

                    <InputLabel label="PRICE (DECIMAL)">
                        <NumberInput
                            value={price}
                            step={0.5}
                            placeholder="0.00"
                            onChange={setPrice}
                        />
                    </InputLabel>

                    <InputLabel label="ACCOUNT ID" tag="readonly">
                        <TextInput value="usr_01J9LITARG7" readOnly/>
                    </InputLabel>

                    <InputLabel label="DISABLED FIELD">
                        <TextInput placeholder="Unavailable" disabled/>
                    </InputLabel>

                    <InputLabel label="FORCED ERROR STATE" tag="required" error="Invalid server value">
                        <TextInput defaultValue="broken_value"/>
                    </InputLabel>
                </div>

                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-4)"}}>
                    <span className="font-dim">Text onChange: {fullName || "(empty)"}</span>
                    <span className="font-dim">Text onLeave: {lastLeftName}</span>
                    <span className="font-dim">Age onChange: {age === null ? "null" : age}</span>
                    <span className="font-dim">Age onLeave: {lastLeftAge}</span>
                    <span className="font-dim">Price onChange: {price === null ? "null" : price}</span>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    FormatInput (RegExp validation on onLeave, no autocomplete)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-4)"
                    }}
                >
                    <InputLabel label="EMAIL" tag="required" error={emailError}>
                        <FormatInput
                            value={email}
                            pattern={/^[^\s@]+@[^\s@]+\.[^\s@]+$/}
                            placeholder="user@domain.com"
                            onChange={(val) => {
                                setEmail(val);
                                setEmailError(undefined);
                            }}
                            onLeave={(val, isMatch) => {
                                setEmailMatchState(`${val || "(empty)"} -> isMatch=${String(isMatch)}`);
                                setEmailError(isMatch ? undefined : "Expected valid email format");
                            }}
                        />
                    </InputLabel>

                    <InputLabel label="HEX COLOR (#RRGGBB)" tag="required" error={hexError}>
                        <FormatInput
                            value={hexColor}
                            pattern={/^#[0-9A-Fa-f]{6}$/}
                            placeholder="#FACC14"
                            onChange={(val) => {
                                setHexColor(val);
                                setHexError(undefined);
                            }}
                            onLeave={(_val, isMatch) => {
                                setHexError(isMatch ? undefined : "Must match #RRGGBB");
                            }}
                        />
                    </InputLabel>

                    <InputLabel label="SEMVER (X.Y.Z)" error={semverError}>
                        <FormatInput
                            value={semver}
                            pattern={/^\d+\.\d+\.\d+$/}
                            placeholder="1.0.0"
                            onChange={(val) => {
                                setSemver(val);
                                setSemverError(undefined);
                            }}
                            onLeave={(_val, isMatch) => {
                                setSemverError(isMatch ? undefined : "Must match X.Y.Z");
                            }}
                        />
                    </InputLabel>
                </div>
                <span className="font-dim">Email onLeave: {emailMatchState}</span>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    TextArea (Multiline, autoGrow, showCount, resize, readOnly & disabled)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-4)"
                    }}
                >
                    <InputLabel label="AUTO-GROW NOTES (MAX 240)" tag="required" error={notesError}>
                        <TextArea
                            value={notes}
                            autoGrow
                            minRows={3}
                            maxRows={7}
                            maxLength={240}
                            showCount
                            placeholder="Write multiline notes..."
                            onChange={(val) => {
                                setNotes(val);
                                if (val.trim() !== "") {
                                    setNotesError(undefined);
                                }
                            }}
                            onLeave={(val) => {
                                if (val.trim() === "") {
                                    setNotesError("Notes cannot be empty");
                                }
                            }}
                        />
                    </InputLabel>

                    <InputLabel label="MANUAL VERTICAL RESIZE">
                        <TextArea
                            defaultValue="Drag the bottom-right handle vertically to resize."
                            rows={4}
                            resize="vertical"
                            showCount
                        />
                    </InputLabel>

                    <InputLabel label="READONLY METADATA" tag="readonly">
                        <TextArea
                            value={"Codec: H.265\nFrame Rate: 60 fps\nColor Space: Rec.709"}
                            readOnly
                            rows={4}
                            resize="none"
                        />
                    </InputLabel>

                    <InputLabel label="DISABLED TEXTAREA">
                        <TextArea
                            defaultValue="Unavailable multiline input"
                            disabled
                            rows={4}
                            resize="none"
                        />
                    </InputLabel>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    All Color Variants (TextInput, NumberInput, FormatInput & TextArea)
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
                            <div style={{display: "grid", gap: "var(--gap-2)"}}>
                                <TextInput placeholder={`Text (${variant})`}/>
                                <NumberInput defaultValue={42} placeholder={`Number (${variant})`}/>
                                <FormatInput
                                    pattern={/^[A-Z0-9-]+$/}
                                    defaultValue="FMT-01"
                                    placeholder={`Format (${variant})`}
                                />
                                <TextArea rows={2} resize="none" placeholder={`TextArea (${variant})`}/>
                            </div>
                        </InputLabel>
                    ))}
                </div>
            </section>
        </div>
    );
};
