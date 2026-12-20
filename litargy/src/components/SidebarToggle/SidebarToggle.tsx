import {useContext} from "react";
import {useLayoutOptional} from "../../context/LayoutContext";
import type {ComponentKind} from "../../types/kind";
import type {Variant} from "../../types/variant";
import {Button, type ControlSize} from "../Button/Button";
import {SidebarDrawerContext} from "../Sidebar/SidebarContext";

/** Target placement context controlling when SidebarToggle renders across the 3 adaptive sidebar modes. */
export type SidebarTogglePlacement = "topbar" | "sidebar" | "auto";

/** Props for the SidebarToggle component. */
export type SidebarToggleProps = {
    placement?: SidebarTogglePlacement;
    size?: ControlSize;
    kind?: ComponentKind;
    variant?: Variant;
    isOpen?: boolean;
    onToggle?: () => void;
    className?: string;
};

/** Renders an external toggle button synchronized with LayoutContext to open/close Sidebar overlays based on the active responsive mode. */
export const SidebarToggle = ({
                                  placement = "auto",
                                  size = "1",
                                  kind = "ghost",
                                  variant = "inherit",
                                  isOpen,
                                  onToggle,
                                  className
                              }: SidebarToggleProps) => {
    const layout = useLayoutOptional();
    const isInDrawer = useContext(SidebarDrawerContext);

    if (onToggle) {
        return (
            <Button
                icon="chevron-down"
                iconRotation={isOpen ? 90 : -90}
                kind={kind}
                size={size}
                variant={variant}
                title={isOpen ? "Collapse sidebar" : "Expand sidebar"}
                onClick={onToggle}
                className={className}
            />
        );
    }

    if (!layout) return null;

    const {sidebarMode, sidebarOverlayOpen, toggleSidebarOverlay, closeSidebarOverlay} = layout;

    if (sidebarMode === "full") {
        return null;
    }

    if (sidebarMode === "compact") {
        if (placement === "topbar") return null;

        return (
            <Button
                icon="chevron-down"
                iconRotation={sidebarOverlayOpen ? 90 : -90}
                kind={kind}
                size={size}
                variant={variant}
                title={sidebarOverlayOpen ? "Collapse sidebar" : "Expand sidebar"}
                onClick={toggleSidebarOverlay}
                className={className}
            />
        );
    }

    if (placement === "sidebar") {
        if (!isInDrawer) return null;

        return (
            <Button
                icon="close"
                kind={kind}
                size={size}
                variant={variant}
                title="Close navigation"
                onClick={closeSidebarOverlay}
                className={className}
            />
        );
    }

    return (
        <Button
            icon="menu"
            kind={kind}
            size={size}
            variant={variant}
            title={sidebarOverlayOpen ? "Close navigation" : "Open navigation"}
            onClick={toggleSidebarOverlay}
            className={className}
        />
    );
};
