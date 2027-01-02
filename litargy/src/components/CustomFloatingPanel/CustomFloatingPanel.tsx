import {useFloating} from "@litargy";
import {ReactNode, type RefObject, useRef} from "react";

export type CustomFloatingPanelProps = {
    isOpen: boolean;
    parentRef: RefObject<HTMLElement | null>;
    children: ReactNode;

    onClose: () => void;
}

export const CustomFloatingPanel = ({
    isOpen,
    parentRef,
    children,
    onClose,
                                    } : CustomFloatingPanelProps) => {
    const floatingPanelRef = useRef<HTMLDivElement>(null)
    const floating = useFloating({
        isOpen: isOpen,
        anchorRef: parentRef,
        floatingRef: floatingPanelRef,
        onClose: onClose,
        offsetRem: 1,
        maxHeightRem: 10,
        matchAnchorWidth: false
    });

    return (
        floating.renderPortal(
            <div className={floating.variantClass} style={floating.floatingStyle} ref={floatingPanelRef}>
                {children}
            </div>
        )
    )
}