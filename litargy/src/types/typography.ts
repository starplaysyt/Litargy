/** Typography size tokens matching `--font-*` variables in theme.css. */
export type TextSize = "small" | "base" | "md" | "lg" | "xl" | "2xl";

/** Font weight options overriding the default weight of a TextSize token. */
export type TextWeight = "normal" | "semibold" | "bold";

/** Horizontal text alignment for single-line HeaderLabel. */
export type HeaderAlign = "left" | "center" | "right";

/** Horizontal text alignment for multi-line Paragraph. */
export type TextAlign = "left" | "center" | "right" | "justify";

/** Multiline whitespace handling modes for Paragraph. */
export type TextWhiteSpace = "normal" | "pre-line" | "pre-wrap";

/** Semantic HTML element tags supported by HeaderLabel. */
export type HeaderTag = "h1" | "h2" | "h3" | "h4" | "span" | "div";
