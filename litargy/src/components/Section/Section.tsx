import {type ReactNode, useState} from "react";
import type {ContainerAppearance, ContainerShadow, ContainerSurface, RadiusToken, SpaceToken} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import {Panel} from "../Panel/Panel";
import {Paragraph} from "../Paragraph/Paragraph";
import {Stack} from "../Stack/Stack";
import styles from "./Section.module.css";

/** Props for the Section component. */
export type SectionProps = {
    children: ReactNode;
    title?: string;
    description?: string;
    actions?: ReactNode;
    collapsible?: boolean;
    defaultCollapsed?: boolean;
    surface?: ContainerSurface;
    appearance?: ContainerAppearance;
    padding?: SpaceToken;
    gap?: SpaceToken;
    radius?: RadiusToken;
    bordered?: boolean;
    shadow?: ContainerShadow;
    variant?: Variant;
    className?: string;
};

/** Renders a structured section panel with an optional title, description, header actions slot, and collapsible body. */
export const Section = ({
                            children,
                            title,
                            description,
                            actions,
                            collapsible = false,
                            defaultCollapsed = false,
                            surface = "1",
                            appearance = "solid",
                            padding = "4",
                            gap = "3",
                            radius = "1",
                            bordered = true,
                            shadow = "none",
                            variant = "inherit",
                            className
                        }: SectionProps) => {
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
    const hasHeader = Boolean(title || description || actions || collapsible);

    return (
        <Panel
            as="section"
            surface={surface}
            appearance={appearance}
            padding={padding}
            radius={radius}
            bordered={bordered}
            shadow={shadow}
            variant={variant}
            className={className}
        >
            <Stack gap={gap}>
                {hasHeader && (
                    <Stack direction="row" align="center" justify="between" gap="3">
                        <Stack gap="1" className={styles.headerText}>
                            {title && (
                                <HeaderLabel as="h2" size="md" bold uppercase>
                                    {title}
                                </HeaderLabel>
                            )}
                            {description && (
                                <Paragraph size="small" dim>
                                    {description}
                                </Paragraph>
                            )}
                        </Stack>
                        {(actions || collapsible) && (
                            <Stack direction="row" align="center" gap="2">
                                {actions}
                                {collapsible && (
                                    <Button
                                        icon="chevron-down"
                                        iconRotation={!isCollapsed ? 180 : 0}
                                        kind="ghost"
                                        size="1"
                                        onClick={() => setIsCollapsed((prev) => !prev)}
                                    />
                                )}
                            </Stack>
                        )}
                    </Stack>
                )}
                {!isCollapsed && children}
            </Stack>
        </Panel>
    );
};
