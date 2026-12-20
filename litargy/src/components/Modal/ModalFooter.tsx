import clsx from "clsx";
import type {ReactNode} from "react";
import {Paragraph} from "../Paragraph/Paragraph";
import {useModalContextOptional} from "./ModalContext";
import styles from "./ModalFooter.module.css";

/** Horizontal alignment options for action buttons inside ModalFooter. */
export type ModalFooterAlign = "start" | "center" | "end" | "between";

/** Props for the ModalFooter component. */
export type ModalFooterProps = {
    children?: ReactNode;
    align?: ModalFooterAlign;
    hint?: string;
    showEscHint?: boolean;
    className?: string;
};

/** Renders the modal action footer with configurable button alignment and optional ESC-close hint. */
export const ModalFooter = ({
                                children,
                                align = "end",
                                hint,
                                showEscHint = true,
                                className
                            }: ModalFooterProps) => {
    const modalContext = useModalContextOptional();
    const canClose = modalContext ? modalContext.canClose : false;
    const resolvedHint = hint ?? (showEscHint && canClose ? "ESC close" : undefined);

    return (
        <div className={clsx(styles.footer, className)}>
            {resolvedHint && (
                <div className={styles.hint}>
                    <Paragraph size="base" dim>
                        {resolvedHint}
                    </Paragraph>
                </div>
            )}
            <div
                className={clsx(
                    styles.actions,
                    styles.actionsFull,
                    styles[`align-${align}`],
                    "variant-secondary"
                )}
            >
                {children}
            </div>
        </div>
    );
};
