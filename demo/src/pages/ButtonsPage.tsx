import {Badge, Button, type ComponentKind, type ControlSize, type Variant} from "litargy";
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

const kinds: ComponentKind[] = ["ghost", "primary", "default"];
const sizes: ControlSize[] = ["1", "2", "3"];

const panelStyle = {
    display: "grid",
    gap: "var(--gap-3)",
    padding: "var(--space-4)",
    backgroundColor: "var(--color-panel)",
    border: "var(--border-width-2) solid var(--color-border)",
    borderRadius: "var(--corner-radius-1)"
};

/** Showcase page displaying Button across all color variants, ComponentKind modes, sizes, square icon-only buttons, disabled, and loading states. */
export const ButtonsPage = () => {
    const [clickCount, setClickCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [variantIndex, setVariantIndex] = useState(2);

    const activeVariant = variants[variantIndex];

    return (
        <div style={{paddingTop: "var(--space-4)", display: "grid", gap: "var(--gap-4)"}}>
            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Variants x ComponentKind (ghost / primary / default)
                </h2>
                <div style={{display: "grid", gap: "var(--gap-3)"}}>
                    {variants.map((variant) => (
                        <div
                            key={variant}
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: "var(--gap-2)",
                                padding: "var(--space-2) var(--space-3)",
                                backgroundColor: "var(--color-panel-2)",
                                border: "var(--border-width-2) solid var(--color-border)",
                                borderRadius: "var(--corner-radius-2)"
                            }}
                        >
              <span className="font-dim-uppercase" style={{minWidth: "10rem"}}>
                {variant}
              </span>
                            {kinds.map((kind) => (
                                <Button
                                    key={kind}
                                    icon="menu"
                                    text={kind}
                                    kind={kind}
                                    variant={variant}
                                    onClick={() => setClickCount((c) => c + 1)}
                                />
                            ))}
                            <Button
                                icon="star"
                                variant={variant}
                                kind="default"
                                onClick={() => setClickCount((c) => c + 1)}
                            />
                            <Button
                                icon="star"
                                variant={variant}
                                kind="primary"
                                onClick={() => setClickCount((c) => c + 1)}
                            />
                        </div>
                    ))}
                </div>
                <span className="font-dim">Interactive click counter: {clickCount}</span>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Sizes (1 / 2 / 3) + Square Icon-Only + Badge Parity
                </h2>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--gap-3)"}}>
                    {sizes.map((size) => (
                        <div key={size} style={{display: "flex", alignItems: "center", gap: "var(--gap-2)"}}>
                            <Button icon="check" text={`Size ${size}`} size={size} variant="primary"/>
                            <Button icon="search" size={size} variant="primary" kind="primary"/>
                        </div>
                    ))}
                </div>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--gap-2)"}}>
                    <Badge icon="info" text="Badge" variant="info"/>
                    <Button icon="info" text="Button Size 1" size="1" variant="info"/>
                    <Badge icon="star" variant="primary"/>
                    <Button icon="star" size="1" variant="primary"/>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Text Only, Disabled & Loading Spinner States
                </h2>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--gap-2)"}}>
                    <Button text="Text Only" variant="primary" kind="primary"/>
                    <Button text="Disabled" icon="menu" disabled variant="primary"/>
                    <Button text="Disabled Primary" icon="menu" disabled kind="primary" variant="danger"/>
                    <Button icon="check" loading={isLoading} variant="secondary"/>
                    <Button loading={isLoading} text="Saving" variant="primary" kind="primary"/>
                    <Button icon="close" loading={isLoading} text="Deleting" variant="danger"/>
                    <Button icon="check" loading={isLoading} variant="success" kind="primary"/>
                    <Button
                        text={isLoading ? "Stop Loading" : "Start Loading"}
                        icon="check"
                        variant="info"
                        onClick={() => setIsLoading((prev) => !prev)}
                    />
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Smooth Variant Transition ({String(activeVariant)})
                </h2>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--gap-2)"}}>
                    <Button
                        icon="star"
                        text={`Variant: ${String(activeVariant)}`}
                        variant={activeVariant}
                        kind="primary"
                        onClick={() => setVariantIndex((i) => (i + 1) % variants.length)}
                    />
                    <Button
                        icon="info"
                        text="Default Kind"
                        variant={activeVariant}
                        onClick={() => setVariantIndex((i) => (i + 1) % variants.length)}
                    />
                    <Button
                        icon="menu"
                        text="Ghost Kind"
                        variant={activeVariant}
                        kind="ghost"
                        onClick={() => setVariantIndex((i) => (i + 1) % variants.length)}
                    />
                </div>
            </section>
        </div>
    );
};
