import clsx from "clsx";
import {Icon, type Variant} from "litargy";
import {useEffect, useState} from "react";
import styles from "./TokensPage.module.css";

const baseColorTokens = [
    "--color-page-bg",
    "--color-panel",
    "--color-panel-2",
    "--color-panel-3",
    "--color-overlay",
    "--color-border",
    "--color-border-hover",
    "--color-border-focus",
    "--color-text",
    "--color-text-dim",
    "--color-disabled-bg",
    "--color-disabled-text",
    "--color-disabled-border"
];

const paletteNames = ["accent", "secondary", "danger", "warning", "info", "success"] as const;

const paletteSuffixes = [
    "",
    "-hover",
    "-active",
    "-contrast",
    "-contrast-hover",
    "-soft",
    "-glow",
    "-border",
    "-border-hover"
] as const;

const variantList: Variant[] = [
    "secondary",
    "primary",
    "danger",
    "warning",
    "info",
    "success"
];

const radiusTokens = [
    "--corner-radius-1",
    "--corner-radius-2",
    "--corner-radius-3",
    "--corner-radius-pill",
    "--corner-radius-full"
];

const borderWidthTokens = [
    "--border-width-1",
    "--border-width-2",
    "--border-glow-width"
];

const spaceTokens = [
    "--space-1",
    "--space-2",
    "--space-3",
    "--space-4",
    "--space-5",
    "--space-6",
    "--gap-1",
    "--gap-2",
    "--gap-3",
    "--gap-4"
];

const sizeTokens = [
    "--size-control-1",
    "--size-control-2",
    "--size-control-3",
    "--size-input",
    "--size-icon-1",
    "--size-icon-2",
    "--size-icon-3",
    "--size-spinner-1",
    "--size-spinner-2",
    "--size-spinner-3"
];

const typographyClasses = [
    "font-small",
    "font-small-uppercase",
    "font-base",
    "font-base-uppercase",
    "font-dim",
    "font-dim-uppercase",
    "font-md",
    "font-md-uppercase",
    "font-lg",
    "font-lg-uppercase",
    "font-xl",
    "font-xl-uppercase",
    "font-2xl",
    "font-2xl-uppercase"
];

const zIndexTokens = ["--z-base", "--z-dropdown", "--z-sticky", "--z-modal", "--z-toast"];

/** Showcase page rendering every dark theme token, palette state, and variant layer visually. */
export const TokensPage = () => {
    const [resolved, setResolved] = useState<Record<string, string>>({});

    useEffect(() => {
        const computed = getComputedStyle(document.body);
        const allTokens = [
            ...baseColorTokens,
            ...paletteNames.flatMap((name) => paletteSuffixes.map((suffix) => `--color-${name}${suffix}`)),
            ...radiusTokens,
            ...borderWidthTokens,
            ...spaceTokens,
            ...sizeTokens,
            ...zIndexTokens,
            "--opacity-disabled",
            "--blur-overlay",
            "--duration-fast",
            "--duration-normal"
        ];

        const values: Record<string, string> = {};
        for (const token of allTokens) {
            values[token] = computed.getPropertyValue(token).trim();
        }
        setResolved(values);
    }, []);

    return (
        <div className={styles.page}>
            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Surfaces, Borders, Text & Disabled
                </h2>
                <div className={styles.grid}>
                    {baseColorTokens.map((token) => (
                        <div key={token} className={styles.swatchCard}>
                            <div className={styles.swatch} style={{backgroundColor: `var(${token})`}}/>
                            <div className={styles.swatchInfo}>
                                <span className={clsx("font-small", styles.tokenName)}>{token}</span>
                                <span className="font-dim">{resolved[token] || "..."}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Color Palettes (accent / secondary / danger / warning / info / success)
                </h2>
                <div className={styles.paletteGrid}>
                    {paletteNames.map((palette) => (
                        <div key={palette} className={styles.paletteCard}>
                            <span className="font-base-uppercase">{palette}</span>
                            {paletteSuffixes.map((suffix) => {
                                const token = `--color-${palette}${suffix}`;
                                return (
                                    <div key={token} className={styles.paletteRow}>
                                        <div className={styles.paletteChip}>
                                            <span className={styles.miniSwatch}
                                                  style={{backgroundColor: `var(${token})`}}/>
                                            <span className="font-small">{token}</span>
                                        </div>
                                        <span className="font-dim">{resolved[token] || "..."}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Variant Layer (--comp-* Mapping)
                </h2>
                <div className={styles.paletteGrid}>
                    {variantList.map((variant) => (
                        <div key={variant} className={clsx(`variant-${variant}`, styles.variantCard)}>
                            <div className={styles.paletteRow}>
                                <span className="font-base-uppercase">.variant-{variant}</span>
                                <Icon icon="star" size="2"/>
                            </div>
                            <div className={styles.variantPreviewRow}>
                <span className={clsx("font-small-uppercase", styles.ghostPill)}>
                  <Icon icon="menu" size="1"/>
                  ghost
                </span>
                                <span className={clsx("font-small-uppercase", styles.filledPill)}>
                  <Icon icon="menu" size="1"/>
                  primary
                </span>
                                <span className={clsx("font-small-uppercase", styles.softPill)}>
                  <Icon icon="menu" size="1"/>
                  default
                </span>
                            </div>
                            <span
                                className="font-dim">Hover card to preview --comp-border-hover & --comp-shadow-glow</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Corner Radii & Border Widths
                </h2>
                <div className={styles.geometryGrid}>
                    {radiusTokens.map((token) => (
                        <div key={token} className={styles.geometryItem}>
                            <div className={styles.radiusBox} style={{borderRadius: `var(${token})`}}/>
                            <span className="font-small">{token}</span>
                            <span className="font-dim">{resolved[token] || "..."}</span>
                        </div>
                    ))}
                    {borderWidthTokens.map((token) => (
                        <div key={token} className={styles.geometryItem}>
                            <div
                                className={styles.radiusBox}
                                style={{
                                    borderRadius: "var(--corner-radius-3)",
                                    borderWidth: `var(${token})`,
                                    borderColor: "var(--color-accent)"
                                }}
                            />
                            <span className="font-small">{token}</span>
                            <span className="font-dim">{resolved[token] || "..."}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>Typography</h2>
                <div className={styles.grid}>
                    {typographyClasses.map((cls) => (
                        <div key={cls} className={styles.effectBox}>
                            <span className="font-dim">.{cls}</span>
                            <span className={cls}>Litargy Roboto Mono 0123456789</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Spacing, Gaps & Control / Icon Sizes
                </h2>
                <div style={{display: "grid", gap: "var(--gap-2)"}}>
                    {[...spaceTokens, ...sizeTokens].map((token) => (
                        <div key={token} className={styles.barRow}>
                            <span className="font-small">{token}</span>
                            <div className={styles.bar} style={{width: `var(${token})`}}/>
                            <span className="font-dim">{resolved[token] || "..."}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2 className={clsx("font-base-uppercase", styles.sectionTitle)}>
                    Effects, Motion & Z-Index
                </h2>
                <div className={styles.grid}>
                    <div className={styles.effectBox} style={{boxShadow: "var(--shadow-1)"}}>
                        <span className="font-small">--shadow-1</span>
                        <span className="font-dim">Panel elevation</span>
                    </div>
                    <div className={styles.effectBox} style={{boxShadow: "var(--shadow-2)"}}>
                        <span className="font-small">--shadow-2</span>
                        <span className="font-dim">Modal / floating elevation</span>
                    </div>
                    <div className={styles.effectBox} style={{boxShadow: "var(--shadow-glow-accent)"}}>
                        <span className="font-small">--shadow-glow-accent</span>
                        <span className="font-dim">Accent halo</span>
                    </div>
                    <div className={styles.effectBox} style={{boxShadow: "var(--shadow-focus)"}}>
                        <span className="font-small">--shadow-focus</span>
                        <span className="font-dim">Focus ring</span>
                    </div>
                    <div className={styles.effectBox} style={{opacity: "var(--opacity-disabled)"}}>
                        <span className="font-small">--opacity-disabled</span>
                        <span className="font-dim">{resolved["--opacity-disabled"] || "..."}</span>
                    </div>
                    <div className={styles.blurDemo}>
                        <div className={styles.blurLayer}>
                            <span className="font-small">--blur-overlay ({resolved["--blur-overlay"] || "..."})</span>
                        </div>
                    </div>
                    <div className={styles.motionBox}>
                        <span className="font-small">Hover for --transition-fast / --transition-normal</span>
                        <span className="font-dim">
              {resolved["--duration-fast"] || "..."} / {resolved["--duration-normal"] || "..."}
            </span>
                    </div>
                    <div className={styles.effectBox}>
                        <span className="font-small">Z-Index Scale</span>
                        <span className="font-dim">
              {zIndexTokens.map((t) => `${t.replace("--z-", "")}: ${resolved[t] || "..."}`).join(" | ")}
            </span>
                    </div>
                </div>
            </section>
        </div>
    );
};
