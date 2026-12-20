import clsx from "clsx";
import type {CSSProperties, ReactNode} from "react";
import type {TextAlign, TextSize, TextWeight, TextWhiteSpace} from "../../types/typography";
import type {Variant} from "../../types/variant";
import textBase from "../Text/textBase.module.css";
import styles from "./Paragraph.module.css";

/** Props for the Paragraph component. */
export type ParagraphProps = {
    children: ReactNode;
    size?: TextSize;
    align?: TextAlign;
    bold?: boolean;
    weight?: TextWeight;
    uppercase?: boolean;
    whiteSpace?: TextWhiteSpace;
    maxLines?: number;
    variant?: Variant;
    dim?: boolean;
    className?: string;
};

/** Renders multi-line wrapping text with unified typography, alignment, whitespace preservation, optional line clamping, and variant colors. */
export const Paragraph = ({
                              children,
                              size = "base",
                              align = "left",
                              bold,
                              weight,
                              uppercase = false,
                              whiteSpace = "normal",
                              maxLines,
                              variant = "inherit",
                              dim = false,
                              className
                          }: ParagraphProps) => {
    const resolvedWeight: TextWeight | undefined =
        weight ?? (bold === true ? "bold" : bold === false ? "normal" : undefined);
    const isClamped = maxLines !== undefined && maxLines > 0;
    const clampStyle: CSSProperties | undefined = isClamped
        ? {WebkitLineClamp: maxLines}
        : undefined;

    return (
        <p
            style={clampStyle}
            className={clsx(
                textBase.text,
                textBase[`size-${size}`],
                textBase[`align-${align}`],
                resolvedWeight && textBase[`weight-${resolvedWeight}`],
                uppercase && textBase.uppercase,
                dim && textBase.dim,
                styles.paragraph,
                styles[`ws-${whiteSpace}`],
                isClamped && styles.clamped,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {children}
        </p>
    );
};
