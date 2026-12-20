import {
    Button,
    type HeaderAlign,
    HeaderLabel,
    Paragraph,
    type TextAlign,
    type TextSize,
    type TextWeight,
    type TextWhiteSpace,
    type Variant
} from "litargy";
import {useState} from "react";

const variantList: Variant[] = [
    "inherit",
    "primary",
    "secondary",
    "danger",
    "warning",
    "info",
    "success"
];

const sizeList: TextSize[] = ["small", "base", "md", "lg", "xl", "2xl"];
const headerAlignList: HeaderAlign[] = ["left", "center", "right"];
const paragraphAlignList: TextAlign[] = ["left", "center", "right", "justify"];
const weightList: TextWeight[] = ["normal", "semibold", "bold"];
const whiteSpaceList: TextWhiteSpace[] = ["normal", "pre-line", "pre-wrap"];

const sampleMultilineText =
    "Litargy design system provides consistent dark-surface typography.\nLine breaks are preserved when whiteSpace is pre-line or pre-wrap, while normal collapses whitespace and wraps naturally across available container width.\nLong diagnostic payloads or deployment summaries can also be clamped cleanly with maxLines.";

/** Demo page showcasing HeaderLabel and Paragraph across sizes, weights, alignment, truncation/wrapping, and variants. */
export const TypographyPage = () => {
    const [size, setSize] = useState<TextSize>("md");
    const [align, setAlign] = useState<TextAlign>("left");
    const [weight, setWeight] = useState<TextWeight | undefined>(undefined);
    const [uppercase, setUppercase] = useState(false);
    const [dim, setDim] = useState(false);
    const [truncate, setTruncate] = useState(true);
    const [whiteSpace, setWhiteSpace] = useState<TextWhiteSpace>("pre-line");
    const [maxLines, setMaxLines] = useState<number | undefined>(undefined);
    const [variant, setVariant] = useState<Variant>("inherit");

    const headerAlign: HeaderAlign = align === "justify" ? "left" : align;

    return (
        <section style={{paddingTop: "var(--space-4)", display: "grid", gap: "var(--gap-4)"}}>
            <div>
                <HeaderLabel as="h2" size="md" uppercase bold>
                    Interactive Typography Playground
                </HeaderLabel>
                <div
                    style={{
                        marginTop: "var(--space-2)",
                        padding: "var(--space-4)",
                        backgroundColor: "var(--comp-surface)",
                        border: "var(--border-width-2) solid var(--comp-border)",
                        borderRadius: "var(--corner-radius-2)",
                        display: "grid",
                        gap: "var(--gap-3)"
                    }}
                >
                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)", alignItems: "center"}}>
                        <HeaderLabel size="small" dim uppercase>
                            Size:
                        </HeaderLabel>
                        {sizeList.map((item) => (
                            <Button
                                key={item}
                                text={item}
                                size="1"
                                kind={size === item ? "primary" : "default"}
                                variant={size === item ? "primary" : "secondary"}
                                onClick={() => setSize(item)}
                            />
                        ))}
                    </div>

                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)", alignItems: "center"}}>
                        <HeaderLabel size="small" dim uppercase>
                            Align:
                        </HeaderLabel>
                        {paragraphAlignList.map((item) => (
                            <Button
                                key={item}
                                text={item}
                                size="1"
                                kind={align === item ? "primary" : "default"}
                                variant={align === item ? "primary" : "secondary"}
                                onClick={() => setAlign(item)}
                            />
                        ))}
                    </div>

                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)", alignItems: "center"}}>
                        <HeaderLabel size="small" dim uppercase>
                            Weight:
                        </HeaderLabel>
                        <Button
                            text="auto"
                            size="1"
                            kind={weight === undefined ? "primary" : "default"}
                            variant={weight === undefined ? "primary" : "secondary"}
                            onClick={() => setWeight(undefined)}
                        />
                        {weightList.map((item) => (
                            <Button
                                key={item}
                                text={item}
                                size="1"
                                kind={weight === item ? "primary" : "default"}
                                variant={weight === item ? "primary" : "secondary"}
                                onClick={() => setWeight(item)}
                            />
                        ))}
                        <Button
                            text={uppercase ? "uppercase: on" : "uppercase: off"}
                            size="1"
                            kind={uppercase ? "primary" : "default"}
                            variant={uppercase ? "info" : "secondary"}
                            onClick={() => setUppercase((prev) => !prev)}
                        />
                        <Button
                            text={dim ? "dim: on" : "dim: off"}
                            size="1"
                            kind={dim ? "primary" : "default"}
                            variant={dim ? "info" : "secondary"}
                            onClick={() => setDim((prev) => !prev)}
                        />
                        <Button
                            text={truncate ? "truncate: on" : "truncate: off"}
                            size="1"
                            kind={truncate ? "primary" : "default"}
                            variant={truncate ? "info" : "secondary"}
                            onClick={() => setTruncate((prev) => !prev)}
                        />
                    </div>

                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)", alignItems: "center"}}>
                        <HeaderLabel size="small" dim uppercase>
                            WhiteSpace:
                        </HeaderLabel>
                        {whiteSpaceList.map((item) => (
                            <Button
                                key={item}
                                text={item}
                                size="1"
                                kind={whiteSpace === item ? "primary" : "default"}
                                variant={whiteSpace === item ? "primary" : "secondary"}
                                onClick={() => setWhiteSpace(item)}
                            />
                        ))}
                        <HeaderLabel size="small" dim uppercase>
                            MaxLines:
                        </HeaderLabel>
                        {[undefined, 2, 3].map((lines) => (
                            <Button
                                key={lines ?? "none"}
                                text={lines === undefined ? "none" : `${lines}`}
                                size="1"
                                kind={maxLines === lines ? "primary" : "default"}
                                variant={maxLines === lines ? "primary" : "secondary"}
                                onClick={() => setMaxLines(lines)}
                            />
                        ))}
                    </div>

                    <div style={{display: "flex", flexWrap: "wrap", gap: "var(--gap-2)", alignItems: "center"}}>
                        <HeaderLabel size="small" dim uppercase>
                            Variant:
                        </HeaderLabel>
                        {variantList.map((item) => (
                            <Button
                                key={item}
                                text={item}
                                size="1"
                                kind={variant === item ? "primary" : "default"}
                                variant={item}
                                onClick={() => setVariant(item)}
                            />
                        ))}
                    </div>

                    <div
                        style={{
                            padding: "var(--space-3)",
                            backgroundColor: "var(--comp-surface-2)",
                            border: "var(--border-width-2) solid var(--comp-border)",
                            borderRadius: "var(--corner-radius-2)",
                            display: "grid",
                            gap: "var(--gap-2)",
                            maxWidth: "46rem",
                            overflow: "hidden"
                        }}
                    >
                        <HeaderLabel
                            as="h3"
                            size={size}
                            align={headerAlign}
                            weight={weight}
                            uppercase={uppercase}
                            truncate={truncate}
                            variant={variant}
                            dim={dim}
                        >
                            Single-line HeaderLabel sample that gracefully truncates when exceeding container width
                        </HeaderLabel>
                        <Paragraph
                            size={size}
                            align={align}
                            weight={weight}
                            uppercase={uppercase}
                            whiteSpace={whiteSpace}
                            maxLines={maxLines}
                            variant={variant}
                            dim={dim}
                        >
                            {sampleMultilineText}
                        </Paragraph>
                    </div>
                </div>
            </div>

            <div>
                <HeaderLabel as="h2" size="md" uppercase bold>
                    HeaderLabel — Single-Line Sizes, Alignment & Truncation
                </HeaderLabel>
                <div
                    style={{
                        marginTop: "var(--space-2)",
                        padding: "var(--space-4)",
                        backgroundColor: "var(--comp-surface)",
                        border: "var(--border-width-2) solid var(--comp-border)",
                        borderRadius: "var(--corner-radius-2)",
                        display: "grid",
                        gap: "var(--gap-3)"
                    }}
                >
                    {sizeList.map((s) => (
                        <div
                            key={s}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "10rem 1fr",
                                alignItems: "center",
                                gap: "var(--gap-3)"
                            }}
                        >
                            <HeaderLabel size="small" dim uppercase>
                                {s}
                            </HeaderLabel>
                            <HeaderLabel size={s}>
                                Litargy single-line header label ({s}) without wrapping
                            </HeaderLabel>
                        </div>
                    ))}

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(24rem, 1fr))",
                            gap: "var(--gap-3)",
                            paddingTop: "var(--space-2)",
                            borderTop: "var(--border-width-2) solid var(--comp-border)"
                        }}
                    >
                        {headerAlignList.map((a) => (
                            <div
                                key={a}
                                style={{
                                    padding: "var(--space-2)",
                                    backgroundColor: "var(--comp-surface-2)",
                                    borderRadius: "var(--corner-radius-3)"
                                }}
                            >
                                <HeaderLabel size="md" align={a} bold uppercase variant="info">
                                    align=&quot;{a}&quot;
                                </HeaderLabel>
                            </div>
                        ))}
                    </div>

                    <div style={{maxWidth: "28rem"}}>
                        <HeaderLabel size="md" truncate>
                            Truncated single-line HeaderLabel with ellipsis when text overflows narrow width
                        </HeaderLabel>
                    </div>
                </div>
            </div>

            <div>
                <HeaderLabel as="h2" size="md" uppercase bold>
                    Paragraph — Multiline Wrapping, Clamping & Alignment
                </HeaderLabel>
                <div
                    style={{
                        marginTop: "var(--space-2)",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(26rem, 1fr))",
                        gap: "var(--gap-3)"
                    }}
                >
                    <div
                        style={{
                            padding: "var(--space-3)",
                            backgroundColor: "var(--comp-surface)",
                            border: "var(--border-width-2) solid var(--comp-border)",
                            borderRadius: "var(--corner-radius-2)",
                            display: "grid",
                            gap: "var(--gap-2)"
                        }}
                    >
                        <HeaderLabel size="small" uppercase bold variant="primary">
                            whiteSpace=&quot;pre-line&quot;
                        </HeaderLabel>
                        <Paragraph whiteSpace="pre-line">
                            {"First line of status report.\nSecond line preserved automatically.\nThird line wraps seamlessly across narrow columns."}
                        </Paragraph>
                    </div>

                    <div
                        style={{
                            padding: "var(--space-3)",
                            backgroundColor: "var(--comp-surface)",
                            border: "var(--border-width-2) solid var(--comp-border)",
                            borderRadius: "var(--corner-radius-2)",
                            display: "grid",
                            gap: "var(--gap-2)"
                        }}
                    >
                        <HeaderLabel size="small" uppercase bold variant="warning">
                            maxLines=2 (line-clamp)
                        </HeaderLabel>
                        <Paragraph maxLines={2} dim>
                            Long operational paragraph that automatically clamps after two rendered lines with an
                            ellipsis so card heights stay aligned across dense grid dashboards.
                        </Paragraph>
                    </div>

                    <div
                        style={{
                            padding: "var(--space-3)",
                            backgroundColor: "var(--comp-surface)",
                            border: "var(--border-width-2) solid var(--comp-border)",
                            borderRadius: "var(--corner-radius-2)",
                            display: "grid",
                            gap: "var(--gap-2)"
                        }}
                    >
                        <HeaderLabel size="small" uppercase bold variant="info">
                            align=&quot;justify&quot; + bold
                        </HeaderLabel>
                        <Paragraph align="justify" bold size="md">
                            Justified bold paragraph block demonstrating balanced left and right edges inside structured
                            multi-column documentation or modal cards.
                        </Paragraph>
                    </div>
                </div>
            </div>

            <div>
                <HeaderLabel as="h2" size="md" uppercase bold>
                    Color Variants (HeaderLabel & Paragraph)
                </HeaderLabel>
                <div
                    style={{
                        marginTop: "var(--space-2)",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(24rem, 1fr))",
                        gap: "var(--gap-3)"
                    }}
                >
                    {variantList.map((v) => (
                        <div
                            key={v}
                            style={{
                                padding: "var(--space-3)",
                                backgroundColor: "var(--comp-surface)",
                                border: "var(--border-width-2) solid var(--comp-border)",
                                borderRadius: "var(--corner-radius-2)",
                                display: "grid",
                                gap: "var(--gap-1)"
                            }}
                        >
                            <HeaderLabel size="md" bold uppercase variant={v}>
                                {v} header
                            </HeaderLabel>
                            <Paragraph size="base" variant={v}>
                                Paragraph colored with variant=&quot;{v}&quot; via --comp-text.
                            </Paragraph>
                            <Paragraph size="small" variant={v} dim>
                                Dimmed secondary caption via dim=true.
                            </Paragraph>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
