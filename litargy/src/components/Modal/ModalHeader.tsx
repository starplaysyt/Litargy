import clsx from "clsx";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import {Icon} from "../Icon/Icon";
import type {IconToken} from "../Icon/iconRegistry";
import {Paragraph} from "../Paragraph/Paragraph";
import {useModalContextOptional} from "./ModalContext";
import styles from "./ModalHeader.module.css";

/** Props for the ModalHeader component. */
export type ModalHeaderProps = {
    title: string;
    subtitle?: string;
    icon?: IconToken;
    iconVariant?: Variant;
    onClose?: () => void;
    className?: string;
};

/** Renders a modal header with an optional tinted icon box, required title, optional subtitle, and context-aware close button. */
export const ModalHeader = ({
                                title,
                                subtitle,
                                icon,
                                iconVariant = "inherit",
                                onClose,
                                className
                            }: ModalHeaderProps) => {
    const modalContext = useModalContextOptional();
    const canClose = modalContext ? modalContext.canClose : Boolean(onClose);
    const handleClose = onClose ?? modalContext?.requestClose;

    return (
        <div className={clsx(styles.header, className)}>
            <div className={styles.leading}>
                {icon && (
                    <div
                        className={clsx(
                            styles.iconBox,
                            iconVariant !== "inherit" && `variant-${iconVariant}`
                        )}
                    >
                        <Icon icon={icon} size="3"/>
                    </div>
                )}
                <div className={styles.textGroup}>
                    <HeaderLabel
                        id={modalContext?.titleId}
                        as="h2"
                        size="lg"
                        bold
                        uppercase
                        className={styles.title}
                    >
                        {title}
                    </HeaderLabel>
                    {subtitle && (
                        <Paragraph size="base" dim uppercase>
                            {subtitle}
                        </Paragraph>
                    )}
                </div>
            </div>
            {canClose && handleClose && (
                <Button
                    icon="close"
                    kind="ghost"
                    size="1"
                    variant="secondary"
                    title="Close"
                    className={styles.closeButton}
                    onClick={handleClose}
                />
            )}
        </div>
    );
};
