import {
    Badge,
    Button,
    ColorArea,
    type ColorFormat,
    ColorInput,
    ColorPicker,
    ColorSlider,
    Grid,
    HeaderLabel,
    InputLabel,
    Panel,
    Paragraph,
    Section,
    Stack,
    ToggleBox
} from "litargy";
import {useState} from "react";

const swatchPresets = [
    "#FACC14",
    "#38BDF8",
    "#22C55E",
    "#F85149",
    "#FB923C",
    "#A855F7"
];

/** Showcase page displaying ColorPicker (HEX/RGB/HSL + alpha toggle), standalone ColorArea, and ColorSlider primitives. */
export const ColorsPage = () => {
    const [colorWithAlpha, setColorWithAlpha] = useState("#38BDF8CC");
    const [format, setFormat] = useState<ColorFormat>("hex");
    const [showAlpha, setShowAlpha] = useState(true);

    const [opaqueColor, setOpaqueColor] = useState("#FACC14");
    const [inputAccent, setInputAccent] = useState("#FACC14");
    const [inputOverlay, setInputOverlay] = useState("#38BDF8B8");
    const [inputSelectOnly, setInputSelectOnly] = useState("#22C55E");
    const [lastLeftColor, setLastLeftColor] = useState("#FACC14");

    const [standaloneHue, setStandaloneHue] = useState(280);
    const [standaloneSat, setStandaloneSat] = useState(78);
    const [standaloneVal, setStandaloneVal] = useState(92);
    const [standaloneAlpha, setStandaloneAlpha] = useState(85);

    return (
        <Stack gap="4">
            <Section
                title="ColorInput (Field + Swatch Thumbnail + Floating ColorPicker)"
                description="Consistent with DateInput / TimeInput: inline color thumbnail, manual HEX/RGB/HSL typing normalized on blur, and portaled ColorPicker popup."
                actions={<Badge text={inputAccent || "empty"} variant="primary"/>}
            >
                <Panel surface="1" padding="4" radius="1">
                    <Stack gap="3">
                        <Grid columns={2} gap="4">
                            <InputLabel label="ACCENT COLOR (#RRGGBB)" tag="required">
                                <ColorInput
                                    value={inputAccent}
                                    onChange={setInputAccent}
                                    onLeave={setLastLeftColor}
                                />
                            </InputLabel>

                            <InputLabel label="OVERLAY WITH ALPHA (#RRGGBBAA)">
                                <ColorInput
                                    value={inputOverlay}
                                    showAlpha
                                    defaultFormat="rgb"
                                    onChange={setInputOverlay}
                                />
                            </InputLabel>

                            <InputLabel label="PICKER ONLY (isInputAllowed={false})">
                                <ColorInput
                                    value={inputSelectOnly}
                                    isInputAllowed={false}
                                    onChange={setInputSelectOnly}
                                />
                            </InputLabel>

                            <InputLabel label="EMPTY OPTIONAL COLOR">
                                <ColorInput defaultValue="" showAlpha/>
                            </InputLabel>

                            <InputLabel label="READONLY COLOR" tag="readonly">
                                <ColorInput value="#FB923C" readOnly/>
                            </InputLabel>

                            <InputLabel label="ERROR / DISABLED EXAMPLE" error="Unsupported color token">
                                <ColorInput defaultValue="#F85149"/>
                            </InputLabel>
                        </Grid>

                        <Paragraph size="small" dim>
                            Accent: {inputAccent || "(empty)"} | Last onLeave: {lastLeftColor || "(empty)"} |
                            Overlay: {inputOverlay} | Select-only: {inputSelectOnly}
                        </Paragraph>
                    </Stack>
                </Panel>
            </Section>

            <Section
                title="ColorPicker (Interactive Palette + Format-Linked Sliders & Inputs)"
                description="Left column renders ColorArea + format-specific ColorSliders; right column renders live preview, format SegmentedControl (HEX / RGB / HSL), and manual inputs with optional alpha channel."
                actions={<Badge text={colorWithAlpha} variant="info"/>}
            >
                <Panel surface="1" padding="4" radius="1">
                    <Stack gap="3">
                        <Stack direction="row" align="center" justify="between" wrap gap="3">
                            <Stack direction="row" align="center" wrap gap="2">
                                {swatchPresets.map((preset) => (
                                    <Button
                                        key={preset}
                                        text={preset}
                                        size="1"
                                        kind={colorWithAlpha.startsWith(preset) ? "primary" : "default"}
                                        variant={colorWithAlpha.startsWith(preset) ? "primary" : "secondary"}
                                        onClick={() => setColorWithAlpha(showAlpha ? `${preset}CC` : preset)}
                                    />
                                ))}
                            </Stack>

                            <ToggleBox
                                checked={showAlpha}
                                variant="primary"
                                size="1"
                                label="Show Alpha Channel"
                                onChange={setShowAlpha}
                            />
                        </Stack>

                        <ColorPicker
                            value={colorWithAlpha}
                            format={format}
                            showAlpha={showAlpha}
                            variant="primary"
                            onChange={setColorWithAlpha}
                            onFormatChange={setFormat}
                        />

                        <Paragraph size="small" dim>
                            Emitted value: {colorWithAlpha} | Active format: {format.toUpperCase()} | Alpha
                            enabled: {String(showAlpha)}
                        </Paragraph>
                    </Stack>
                </Panel>
            </Section>

            <Section
                title="Opaque Picker (showAlpha={false}) & ReadOnly / Disabled"
                description="Without alpha channel, ColorPicker outputs #RRGGBB and hides alpha slider & input."
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <Stack direction="row" align="center" justify="between" gap="2">
                                <HeaderLabel size="small" bold uppercase>
                                    RGB Default Format (#RRGGBB)
                                </HeaderLabel>
                                <Badge text={opaqueColor} variant="primary"/>
                            </Stack>
                            <ColorPicker
                                value={opaqueColor}
                                defaultFormat="rgb"
                                showAlpha={false}
                                onChange={setOpaqueColor}
                            />
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                ReadOnly State
                            </HeaderLabel>
                            <ColorPicker
                                defaultValue="#22C55E80"
                                defaultFormat="hsl"
                                showAlpha
                                readOnly
                            />
                        </Stack>
                    </Panel>
                </Grid>
            </Section>

            <Section
                title="Standalone Decomposed Primitives (ColorArea & ColorSlider)"
                description="ColorArea and ColorSlider can be composed independently inside toolbars, layer inspectors, or gradient editors."
            >
                <Grid columns={2} gap="4">
                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                ColorArea (2D SV Plane)
                            </HeaderLabel>
                            <ColorArea
                                hue={standaloneHue}
                                saturation={standaloneSat}
                                value={standaloneVal}
                                onChange={(s, v) => {
                                    setStandaloneSat(s);
                                    setStandaloneVal(v);
                                }}
                            />
                            <Paragraph size="small" dim>
                                H={Math.round(standaloneHue)}° S={Math.round(standaloneSat)}%
                                V={Math.round(standaloneVal)}%
                            </Paragraph>
                        </Stack>
                    </Panel>

                    <Panel surface="1" padding="4" radius="1">
                        <Stack gap="3">
                            <HeaderLabel size="small" bold uppercase>
                                ColorSlider Channels
                            </HeaderLabel>
                            <ColorSlider
                                channel="hue"
                                label="HUE"
                                valueText={`${Math.round(standaloneHue)}°`}
                                value={standaloneHue}
                                onChange={setStandaloneHue}
                            />
                            <ColorSlider
                                channel="saturation"
                                label="SATURATION"
                                valueText={`${Math.round(standaloneSat)}%`}
                                value={standaloneSat}
                                trackBackground={`linear-gradient(to right, hsl(${standaloneHue}, 0%, 50%), hsl(${standaloneHue}, 100%, 50%))`}
                                thumbColor={`hsl(${standaloneHue}, ${standaloneSat}%, 50%)`}
                                onChange={setStandaloneSat}
                            />
                            <ColorSlider
                                channel="alpha"
                                label="OPACITY"
                                valueText={`${standaloneAlpha}%`}
                                value={standaloneAlpha}
                                trackBackground={`linear-gradient(to right, rgba(168, 85, 247, 0), rgba(168, 85, 247, 1))`}
                                thumbColor={`rgba(168, 85, 247, ${standaloneAlpha / 100})`}
                                onChange={setStandaloneAlpha}
                            />
                        </Stack>
                    </Panel>
                </Grid>
            </Section>
        </Stack>
    );
};
