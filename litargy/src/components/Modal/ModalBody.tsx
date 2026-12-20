import clsx from "clsx";
import type {ReactNode} from "react";
import type {SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import styles from "./ModalBody.module.css";

/** Props for the ModalBody component. */
export type ModalBodyProps = {
    children?: ReactNode;
    padding?: SpaceToken;
    variant?: Variant;
    className?: string;
};

/** Renders the scrollable content region of a Modal, isolating form controls in a clean surface variant by default. */
export const ModalBody = ({
                              children,
                              padding = "5",
                              variant = "secondary",
                              className
                          }: ModalBodyProps) => {
    return (
        <div
            className={clsx(
                styles.body,
                styles[`padding-${padding}`],
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {children}
        </div>
    );
};
