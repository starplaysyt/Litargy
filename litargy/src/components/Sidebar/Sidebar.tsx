import clsx from "clsx";
import {type CSSProperties, type ReactNode, useContext, useEffect, useState} from "react";
import {useLayoutOptional} from "../../context/LayoutContext";
import {useNavigationOptional} from "../../context/NavigationContext";
import type {NavGroupConfig, NavItemConfig} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import {NavItem} from "../NavItem/NavItem";
import {SidebarToggle} from "../SidebarToggle/SidebarToggle";
import styles from "./Sidebar.module.css";
import {SidebarDrawerContext} from "./SidebarContext";

/** Props for the Sidebar component. */
export type SidebarProps = {
    items?: NavItemConfig[];
    groups?: NavGroupConfig[];
    header?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode;
    collapsed?: boolean;
    onToggleCollapse?: () => void;
    collapsible?: boolean;
    width?: string;
    collapsedWidth?: string;
    variant?: Variant;
    className?: string;
};

const SidebarEntry = ({
                          item,
                          isCollapsed
                      }: {
    item: NavItemConfig;
    isCollapsed: boolean;
}) => {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const hasActiveChild = Boolean(
        item.children?.some(
            (child) => child.active || child.children?.some((nested) => nested.active)
        )
    );
    const [expanded, setExpanded] = useState(Boolean(item.active || hasActiveChild));

    useEffect(() => {
        if (hasActiveChild) {
            setExpanded(true);
        }
    }, [hasActiveChild]);

    if (isCollapsed || !hasChildren) {
        return (
            <NavItem
                label={item.label}
                to={item.to}
                end={item.end}
                icon={item.icon}
                badge={item.badge}
                badgeVariant={item.badgeVariant}
                active={item.active}
                disabled={item.disabled}
                onClick={item.onClick}
                collapsed={isCollapsed}
                orientation="vertical"
            />
        );
    }

    return (
        <div className={styles.itemContainer}>
            <div className={styles.parentRow}>
                <NavItem
                    label={item.label}
                    to={item.to}
                    end={item.end}
                    icon={item.icon}
                    badge={item.badge}
                    badgeVariant={item.badgeVariant}
                    active={item.active}
                    disabled={item.disabled}
                    onClick={item.onClick}
                    orientation="vertical"
                    className={styles.parentItem}
                />
                <Button
                    icon="chevron-down"
                    iconRotation={expanded ? 180 : 0}
                    kind="ghost"
                    size="1"
                    title={expanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
                    onClick={() => setExpanded((prev) => !prev)}
                    className={styles.subToggle}
                />
            </div>

            {expanded && item.children && (
                <div className={styles.subList}>
                    {item.children.map((child) => (
                        <NavItem
                            key={child.id ?? child.to ?? child.label}
                            label={child.label}
                            to={child.to}
                            end={child.end}
                            icon={child.icon}
                            badge={child.badge}
                            badgeVariant={child.badgeVariant}
                            active={child.active}
                            disabled={child.disabled}
                            onClick={child.onClick}
                            size="1"
                            orientation="vertical"
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

/** Renders a full-height adaptive navigation sidebar supporting 3 responsive modes, centered icon-only rail, expandable sub-navigation, and SidebarToggle. */
export const Sidebar = ({
                            items,
                            groups,
                            header,
                            footer,
                            children,
                            collapsed,
                            onToggleCollapse,
                            collapsible = true,
                            width = "24rem",
                            collapsedWidth = "6rem",
                            variant = "inherit",
                            className
                        }: SidebarProps) => {
    const layout = useLayoutOptional();
    const navigation = useNavigationOptional();
    const isInDrawer = useContext(SidebarDrawerContext);

    const isControlled = collapsed !== undefined;
    const mode = layout?.sidebarMode ?? "full";

    const isCollapsed = isInDrawer
        ? false
        : isControlled
            ? collapsed
            : mode === "compact"
                ? layout?.sidebarCollapsed ?? true
                : false;

    const showControlledToggle = isControlled && collapsible && Boolean(onToggleCollapse);
    const showContextToggle =
        !isControlled &&
        collapsible &&
        Boolean(layout) &&
        (isInDrawer || mode === "compact");

    const hasExplicitContent = Boolean(items?.length || groups?.length || children);
    const resolvedGroups = !hasExplicitContent ? navigation?.sidebarGroups : groups;

    const sidebarStyle: CSSProperties = {
        width: isCollapsed ? collapsedWidth : width
    };

    return (
        <aside
            style={sidebarStyle}
            aria-label="Sidebar navigation"
            className={clsx(
                styles.sidebar,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {(header || showControlledToggle || showContextToggle) && (
                <div className={clsx(styles.header, isCollapsed && styles.headerCollapsed)}>
                    {!isCollapsed && header && <div className={styles.headerSlot}>{header}</div>}
                    {showControlledToggle ? (
                        <SidebarToggle
                            isOpen={!collapsed}
                            onToggle={onToggleCollapse}
                        />
                    ) : (
                        showContextToggle && <SidebarToggle placement="sidebar"/>
                    )}
                </div>
            )}

            <nav className={clsx(styles.body, isCollapsed && styles.bodyCollapsed)}>
                {items && items.length > 0 && (
                    <div className={styles.group}>
                        {items.map((item) => (
                            <SidebarEntry
                                key={item.id ?? item.to ?? item.label}
                                item={item}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                    </div>
                )}

                {resolvedGroups?.map((group, idx) => (
                    <div key={group.id ?? group.title ?? idx} className={styles.group}>
                        {group.title && !isCollapsed && (
                            <div className={styles.groupTitle}>
                                <HeaderLabel size="small" dim uppercase>
                                    {group.title}
                                </HeaderLabel>
                            </div>
                        )}
                        {group.items.map((item) => (
                            <SidebarEntry
                                key={item.id ?? item.to ?? item.label}
                                item={item}
                                isCollapsed={isCollapsed}
                            />
                        ))}
                    </div>
                ))}

                {children}
            </nav>

            {!isCollapsed && footer && <div className={styles.footer}>{footer}</div>}
        </aside>
    );
};
