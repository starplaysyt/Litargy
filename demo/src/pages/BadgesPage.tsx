import clsx from "clsx";
import {Badge, type ComponentKind, type Variant} from "litargy";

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

const panelStyle = {
    display: "grid",
    gap: "var(--gap-3)",
    padding: "var(--space-4)",
    backgroundColor: "var(--color-panel)",
    border: "var(--border-width-2) solid var(--color-border)",
    borderRadius: "var(--corner-radius-1)"
};

/** Showcase page displaying Badge across all color variants, ComponentKind modes, and content combinations. */
export const BadgesPage = () => {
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
                                <Badge
                                    key={kind}
                                    icon="menu"
                                    text={kind}
                                    kind={kind}
                                    variant={variant}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Content Modes (Icon + Text / Text Only / Icon Only)
                </h2>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--gap-2)"}}>
                    <Badge icon="check" text="Verified" variant="success"/>
                    <Badge icon="warning" text="Warning" variant="warning" kind="primary"/>
                    <Badge icon="error" text="Critical" variant="danger"/>
                    <Badge text="Text Only" variant="info"/>
                    <Badge text="Primary Only" variant="primary" kind="primary"/>
                    <Badge icon="star" variant="primary"/>
                    <Badge icon="star" variant="primary" kind="primary"/>
                    <Badge icon="search" variant="info" kind="ghost"/>
                    <Badge icon="close" variant="danger" kind="primary"/>
                </div>
            </section>

            <section style={panelStyle}>
                <h2 className="font-base-uppercase" style={{margin: 0}}>
                    Parent Variant Inheritance (variant=&quot;inherit&quot; vs Local Override)
                </h2>
                <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-3)"}}>
                    {(["primary", "danger", "info"] as const).map((parentVariant) => (
                        <div
                            key={parentVariant}
                            className={clsx(`variant-${parentVariant}`)}
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: "var(--gap-2)",
                                padding: "var(--space-3)",
                                backgroundColor: "var(--color-panel-2)",
                                border: "var(--border-width-2) solid var(--comp-border)",
                                borderRadius: "var(--corner-radius-2)"
                            }}
                        >
                            <span className="font-small-uppercase">Parent: {parentVariant}</span>
                            <Badge icon="info" text="inherit"/>
                            <Badge icon="info" text="inherit primary" kind="primary"/>
                            <Badge icon="check" text="override success" variant="success"/>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};
