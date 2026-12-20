import clsx from "clsx";
import type {ReactNode} from "react";
import type {HeaderAlign, HeaderTag, TextSize, TextWeight} from "../../types/typography";
import type {Variant} from "../../types/variant";
import textBase from "../Text/textBase.module.css";
import styles from "./HeaderLabel.module.css";

/** Props for the HeaderLabel component. */
export type HeaderLabelProps = {
    id?: string;
    children: ReactNode;
    as?: HeaderTag;
    size?: TextSize;
    align?: HeaderAlign;
    bold?: boolean;
    weight?: TextWeight;
    uppercase?: boolean;
    truncate?: boolean;
    variant?: Variant;
    dim?: boolean;
    className?: string;
};

/** Renders a single-line non-wrapping heading or label with unified typography, alignment, truncation, and variant color controls. */
export const HeaderLabel = ({
                                id,
                                children,
                                as = "span",
                                size = "lg",
                                align = "left",
                                bold,
                                weight,
                                uppercase = false,
                                truncate = true,
                                variant = "inherit",
                                dim = false,
                                className
                            }: HeaderLabelProps) => {
    const Tag = as;
    const resolvedWeight: TextWeight | undefined =
        weight ?? (bold === true ? "bold" : bold === false ? "normal" : undefined);

    return (
        <Tag
            id={id}
            className={clsx(
                textBase.text,
                textBase[`size-${size}`],
                textBase[`align-${align}`],
                resolvedWeight && textBase[`weight-${resolvedWeight}`],
                uppercase && textBase.uppercase,
                dim && textBase.dim,
                styles.header,
                truncate && styles.truncate,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {children}
        </Tag>
    );
};
