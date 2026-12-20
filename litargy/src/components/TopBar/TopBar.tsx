import clsx from "clsx";
import {type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import {Link, useInRouterContext} from "react-router-dom";
import {useLayoutOptional} from "../../context/LayoutContext";
import {useNavigationOptional} from "../../context/NavigationContext";
import {useFloating} from "../../hooks/useFloating";
import type {NavItemConfig} from "../../types/layout";
import type {Variant} from "../../types/variant";
import {Button} from "../Button/Button";
import {HeaderLabel} from "../HeaderLabel/HeaderLabel";
import {NavItem} from "../NavItem/NavItem";
import {Panel} from "../Panel/Panel";
import {SidebarToggle} from "../SidebarToggle/SidebarToggle";
import {Stack} from "../Stack/Stack";
import styles from "./TopBar.module.css";

/** Props for the TopBar component. */
export type TopBarProps = {
    title?: string;
    brand?: ReactNode;
    brandTo?: string;
    items?: NavItemConfig[];
    children?: ReactNode;
    actions?: ReactNode;
    showMenuButton?: boolean;
    sticky?: boolean;
    variant?: Variant;
    className?: string;
};

type OverflowState = {
    compact: boolean;
    visibleCount: number;
};

/** Renders a persistent, overflow-adaptive top navigation bar that automatically collapses nav buttons to icon-only mode when space narrows. */
export const TopBar = ({
                           title,
                           brand,
                           brandTo,
                           items,
                           children,
                           actions,
                           showMenuButton = false,
                           sticky = true,
                           variant = "inherit",
                           className
                       }: TopBarProps) => {
    const inRouter = useInRouterContext();
    const layout = useLayoutOptional();
    const navigation = useNavigationOptional();
    const resolvedItems = items ?? navigation?.topBarItems;
    const itemCount = resolvedItems?.length ?? 0;

    const headerRef = useRef<HTMLElement>(null);
    const navRef = useRef<HTMLElement>(null);
    const measureFullRef = useRef<HTMLDivElement>(null);
    const measureCompactRef = useRef<HTMLDivElement>(null);
    const overflowAnchorRef = useRef<HTMLDivElement>(null);
    const overflowFloatingRef = useRef<HTMLDivElement>(null);

    const [overflowState, setOverflowState] = useState<OverflowState>({
        compact: false,
        visibleCount: itemCount
    });
    const [overflowMenuOpen, setOverflowMenuOpen] = useState(false);

    const closeOverflowMenu = useCallback(() => {
        setOverflowMenuOpen(false);
    }, []);

    const {floatingStyle, variantClass, renderPortal} = useFloating({
        isOpen: overflowMenuOpen,
        anchorRef: overflowAnchorRef,
        verticalAnchorRef: headerRef,
        floatingRef: overflowFloatingRef,
        onClose: closeOverflowMenu,
        offsetRem: 0.6,
        matchAnchorWidth: false,
        align: "center"
    });

    const recomputeFit = useCallback(() => {
        const navEl = navRef.current;
        const fullEl = measureFullRef.current;
        const compactEl = measureCompactRef.current;

        if (!navEl || !fullEl || !compactEl || itemCount === 0) {
            setOverflowState((prev) =>
                prev.compact === false && prev.visibleCount === itemCount
                    ? prev
                    : {compact: false, visibleCount: itemCount}
            );
            return;
        }

        const available = navEl.clientWidth;
        if (available <= 0) return;

        if (fullEl.scrollWidth <= available + 1) {
            setOverflowState((prev) =>
                prev.compact === false && prev.visibleCount === itemCount
                    ? prev
                    : {compact: false, visibleCount: itemCount}
            );
            setOverflowMenuOpen(false);
            return;
        }

        if (compactEl.scrollWidth <= available + 1) {
            setOverflowState((prev) =>
                prev.compact === true && prev.visibleCount === itemCount
                    ? prev
                    : {compact: true, visibleCount: itemCount}
            );
            setOverflowMenuOpen(false);
            return;
        }

        const childEls = Array.from(compactEl.children) as HTMLElement[];
        const gapPx = 4;
        const moreButtonReserve = 36;
        const budget = Math.max(0, available - moreButtonReserve);

        let used = 0;
        let count = 0;

        for (const child of childEls) {
            const nextWidth = child.offsetWidth + (count > 0 ? gapPx : 0);
            if (used + nextWidth <= budget) {
                used += nextWidth;
                count += 1;
            } else {
                break;
            }
        }

        setOverflowState((prev) =>
            prev.compact === true && prev.visibleCount === count
                ? prev
                : {compact: true, visibleCount: count}
        );
    }, [itemCount]);

    useLayoutEffect(() => {
        recomputeFit();
    }, [recomputeFit, resolvedItems]);

    useEffect(() => {
        const navEl = navRef.current;
        if (!navEl) return;

        const observer = new ResizeObserver(() => {
            recomputeFit();
        });
        observer.observe(navEl);

        let active = true;
        document.fonts?.ready.then(() => {
            if (active) recomputeFit();
        });

        return () => {
            active = false;
            observer.disconnect();
        };
    }, [recomputeFit]);

    const brandContent =
        brand ??
        (title ? (
            <HeaderLabel size="md" bold uppercase>
                {title}
            </HeaderLabel>
        ) : null);

    const visibleItems = resolvedItems
        ? resolvedItems.slice(0, overflowState.visibleCount)
        : [];
    const hiddenOverflowItems = resolvedItems
        ? resolvedItems.slice(overflowState.visibleCount)
        : [];

    return (
        <header
            ref={headerRef}
            className={clsx(
                styles.topBar,
                sticky && styles.sticky,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div className={styles.left}>
                {showMenuButton && <SidebarToggle placement="topbar" className={styles.menuButton}/>}

                {brandContent &&
                    (brandTo && inRouter ? (
                        <Link
                            to={brandTo}
                            className={styles.brandLink}
                            onClick={(event) => {
                                if (navigation) {
                                    event.preventDefault();
                                    navigation.navigate(brandTo);
                                    layout?.closeMobileSidebar();
                                }
                            }}
                        >
                            {brandContent}
                        </Link>
                    ) : (
                        <div className={styles.brandLink}>{brandContent}</div>
                    ))}

                {resolvedItems && resolvedItems.length > 0 && (
                    <nav ref={navRef} className={styles.nav} aria-label="Primary navigation">
                        {visibleItems.map((item) => (
                            <NavItem
                                key={item.id ?? item.to ?? item.label}
                                label={item.label}
                                to={item.to}
                                end={item.end}
                                icon={item.icon}
                                badge={item.badge}
                                badgeVariant={item.badgeVariant}
                                active={item.active}
                                disabled={item.disabled}
                                collapsed={overflowState.compact}
                                size="1"
                                onClick={item.onClick}
                                orientation="horizontal"
                            />
                        ))}

                        {hiddenOverflowItems.length > 0 && (
                            <div ref={overflowAnchorRef} className={styles.overflowTrigger}>
                                <Button
                                    icon="chevron-down"
                                    iconRotation={overflowMenuOpen ? 180 : 0}
                                    kind={
                                        hiddenOverflowItems.some((item) => item.active)
                                            ? "default"
                                            : "ghost"
                                    }
                                    variant={
                                        hiddenOverflowItems.some((item) => item.active)
                                            ? "primary"
                                            : "inherit"
                                    }
                                    size="1"
                                    title="More navigation items"
                                    onClick={() => setOverflowMenuOpen((prev) => !prev)}
                                />
                            </div>
                        )}

                        <div className={styles.measureHost} aria-hidden="true">
                            <div ref={measureFullRef} className={styles.measureRow}>
                                {resolvedItems.map((item) => (
                                    <NavItem
                                        key={`full-${item.id ?? item.to ?? item.label}`}
                                        label={item.label}
                                        icon={item.icon}
                                        badge={item.badge}
                                        size="1"
                                        orientation="horizontal"
                                    />
                                ))}
                            </div>

                            <div ref={measureCompactRef} className={styles.measureRow}>
                                {resolvedItems.map((item) => (
                                    <NavItem
                                        key={`compact-${item.id ?? item.to ?? item.label}`}
                                        label={item.label}
                                        icon={item.icon}
                                        collapsed
                                        size="1"
                                        orientation="horizontal"
                                    />
                                ))}
                            </div>
                        </div>
                    </nav>
                )}

                {(!resolvedItems || resolvedItems.length === 0) && children && (
                    <nav className={styles.navCustom} aria-label="Primary navigation">
                        {children}
                    </nav>
                )}
            </div>

            {actions && <div className={styles.actions}>{actions}</div>}

            {hiddenOverflowItems.length > 0 &&
                renderPortal(
                    <div ref={overflowFloatingRef} style={floatingStyle} className={variantClass}>
                        <Panel surface="2" padding="2" radius="2" shadow="2" className={styles.overflowMenu}>
                            <Stack gap="1">
                                {hiddenOverflowItems.map((item) => (
                                    <NavItem
                                        key={`overflow-${item.id ?? item.to ?? item.label}`}
                                        label={item.label}
                                        to={item.to}
                                        end={item.end}
                                        icon={item.icon}
                                        badge={item.badge}
                                        badgeVariant={item.badgeVariant}
                                        active={item.active}
                                        disabled={item.disabled}
                                        size="2"
                                        orientation="vertical"
                                        onClick={() => {
                                            item.onClick?.();
                                            closeOverflowMenu();
                                        }}
                                    />
                                ))}
                            </Stack>
                        </Panel>
                    </div>
                )}
        </header>
    );
};
