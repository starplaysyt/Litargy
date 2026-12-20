import clsx from "clsx";
import {useInRouterContext, useMatch, useNavigate, useResolvedPath} from "react-router-dom";
import {useLayoutOptional} from "../../context/LayoutContext";
import {useNavigationOptional} from "../../context/NavigationContext";
import type {Variant} from "../../types/variant";
import {Badge} from "../Badge/Badge";
import {Button, type ControlSize} from "../Button/Button";
import type {IconToken} from "../Icon/iconRegistry";
import styles from "./NavItem.module.css";

/** Orientation options for NavItem inside TopBar or Sidebar. */
export type NavItemOrientation = "horizontal" | "vertical";

/** Props for the NavItem component. */
export type NavItemProps = {
    label: string;
    to?: string;
    end?: boolean;
    icon?: IconToken;
    badge?: string;
    badgeVariant?: Variant;
    active?: boolean;
    collapsed?: boolean;
    orientation?: NavItemOrientation;
    size?: ControlSize;
    variant?: Variant;
    disabled?: boolean;
    onClick?: () => void;
    className?: string;
};

type RouterNavItemProps = NavItemProps & { to: string };

const RouterNavItem = ({
                           to,
                           end,
                           label,
                           icon,
                           badge,
                           badgeVariant,
                           active,
                           collapsed = false,
                           orientation = "horizontal",
                           size = "2",
                           variant = "inherit",
                           disabled = false,
                           onClick,
                           className
                       }: RouterNavItemProps) => {
    const layout = useLayoutOptional();
    const navigation = useNavigationOptional();
    const routerNavigate = useNavigate();
    const resolved = useResolvedPath(to);
    const match = useMatch({path: resolved.pathname, end: end ?? to === "/"});

    const isActive = active ?? Boolean(match);
    const resolvedVariant: Variant =
        variant !== "inherit" ? variant : isActive ? "primary" : "inherit";
    const resolvedIcon: IconToken | undefined = collapsed ? icon ?? "menu" : icon;

    const handlePress = () => {
        if (disabled) return;
        onClick?.();
        if (navigation) {
            navigation.navigate(to);
        } else {
            routerNavigate(to);
        }
        layout?.closeMobileSidebar();
    };

    const buttonNode = (
        <Button
            icon={resolvedIcon}
            text={collapsed ? undefined : label}
            kind={isActive ? "default" : "ghost"}
            variant={resolvedVariant}
            size={size}
            disabled={disabled}
            title={collapsed ? label : undefined}
            ariaCurrent={isActive ? "page" : undefined}
            onClick={handlePress}
            className={clsx(
                orientation === "vertical"
                    ? collapsed
                        ? styles.buttonVerticalCollapsed
                        : styles.buttonVertical
                    : styles.buttonHorizontal,
                !badge || collapsed ? className : undefined
            )}
        />
    );

    if (!badge || collapsed) {
        return buttonNode;
    }

    return (
        <div
            className={clsx(
                styles.wrapper,
                orientation === "vertical" && styles.wrapperVertical,
                className
            )}
        >
            {buttonNode}
            <Badge text={badge} variant={badgeVariant} className={styles.badge}/>
        </div>
    );
};

/** Renders a route-aware navigation Button supporting active highlighting, icons, badges, and collapsed icon-only mode. */
export const NavItem = (props: NavItemProps) => {
    const inRouter = useInRouterContext();
    const layout = useLayoutOptional();
    const {
        to,
        label,
        icon,
        badge,
        badgeVariant,
        active = false,
        collapsed = false,
        orientation = "horizontal",
        size = "2",
        variant = "inherit",
        disabled = false,
        onClick,
        className
    } = props;

    if (to && inRouter) {
        return <RouterNavItem {...props} to={to}/>;
    }

    const resolvedVariant: Variant =
        variant !== "inherit" ? variant : active ? "primary" : "inherit";
    const resolvedIcon: IconToken | undefined = collapsed ? icon ?? "menu" : icon;

    const handlePress = () => {
        if (disabled) return;
        onClick?.();
        if (to && !inRouter) {
            window.location.assign(to);
        }
        layout?.closeMobileSidebar();
    };

    const buttonNode = (
        <Button
            icon={resolvedIcon}
            text={collapsed ? undefined : label}
            kind={active ? "default" : "ghost"}
            variant={resolvedVariant}
            size={size}
            disabled={disabled}
            title={collapsed ? label : undefined}
            ariaCurrent={active ? "page" : undefined}
            onClick={handlePress}
            className={clsx(
                orientation === "vertical"
                    ? collapsed
                        ? styles.buttonVerticalCollapsed
                        : styles.buttonVertical
                    : styles.buttonHorizontal,
                !badge || collapsed ? className : undefined
            )}
        />
    );

    if (!badge || collapsed) {
        return buttonNode;
    }

    return (
        <div
            className={clsx(
                styles.wrapper,
                orientation === "vertical" && styles.wrapperVertical,
                className
            )}
        >
            {buttonNode}
            <Badge text={badge} variant={badgeVariant} className={styles.badge}/>
        </div>
    );
};
