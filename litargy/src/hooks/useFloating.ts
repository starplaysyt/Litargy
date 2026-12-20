import {
    type CSSProperties,
    type ReactNode,
    type ReactPortal,
    type RefObject,
    useCallback,
    useEffect,
    useLayoutEffect,
    useState
} from "react";
import {createPortal} from "react-dom";

/** Horizontal alignment of the floating surface relative to anchorRef. */
export type FloatingAlign = "start" | "center" | "end";

/** Options for configuring floating portal positioning and dismissal behavior. */
export type UseFloatingOptions = {
    isOpen: boolean;
    anchorRef: RefObject<HTMLElement | null>;
    floatingRef: RefObject<HTMLElement | null>;
    verticalAnchorRef?: RefObject<HTMLElement | null>;
    onClose: () => void;
    offsetRem?: number;
    maxHeightRem?: number;
    matchAnchorWidth?: boolean;
    align?: FloatingAlign;
};

/** Return values from useFloating for positioning and portaling floating surfaces. */
export type UseFloatingResult = {
    floatingStyle: CSSProperties;
    variantClass: string | undefined;
    renderPortal: (content: ReactNode) => ReactPortal | null;
};

const getRootFontSizePx = (): number => {
    if (typeof window === "undefined") return 10;
    const parsed = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
};

const resolveVariantClass = (anchor: HTMLElement | null): string | undefined => {
    const host = anchor?.closest('[class*="variant-"]');
    if (!host) return undefined;
    const match = host.className.match(/\bvariant-\S+/);
    return match?.[0];
};

const stylesEqual = (a: CSSProperties, b: CSSProperties): boolean => {
    const keysA = Object.keys(a) as (keyof CSSProperties)[];
    const keysB = Object.keys(b) as (keyof CSSProperties)[];
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) => a[key] === b[key]);
};

/** Manages fixed viewport positioning, inherited variant class resolution, outside click/Escape closing, and portal rendering for floating lists and popups. */
export const useFloating = ({
                                isOpen,
                                anchorRef,
                                floatingRef,
                                verticalAnchorRef,
                                onClose,
                                offsetRem = 0.4,
                                maxHeightRem = 24,
                                matchAnchorWidth = true,
                                align = "start"
                            }: UseFloatingOptions): UseFloatingResult => {
    const [floatingStyle, setFloatingStyle] = useState<CSSProperties>({
        position: "fixed",
        visibility: "hidden"
    });
    const [variantClass, setVariantClass] = useState<string | undefined>(undefined);

    const updatePosition = useCallback(() => {
        const anchor = anchorRef.current;
        if (!anchor) return;

        const rect = anchor.getBoundingClientRect();
        const vRect = verticalAnchorRef?.current?.getBoundingClientRect() ?? rect;
        const rootPx = getRootFontSizePx();
        const offsetPx = offsetRem * rootPx;
        const maxPx = maxHeightRem * rootPx;
        const viewportPaddingPx = 0.8 * rootPx;

        const floatingEl = floatingRef.current;
        const measuredChild = floatingEl?.firstElementChild as HTMLElement | null;
        const naturalHeight = measuredChild
            ? Math.max(measuredChild.scrollHeight, measuredChild.getBoundingClientRect().height)
            : (floatingEl?.scrollHeight || 0);
        const floatingWidth =
            measuredChild?.getBoundingClientRect().width ||
            floatingEl?.getBoundingClientRect().width ||
            0;

        const spaceBelow = window.innerHeight - vRect.bottom - offsetPx - viewportPaddingPx;
        const spaceAbove = vRect.top - offsetPx - viewportPaddingPx;
        const requiredHeight =
            naturalHeight > 0 ? Math.min(maxPx, naturalHeight) : Math.min(maxPx, 14 * rootPx);
        const openUpward = spaceBelow < requiredHeight && spaceAbove > spaceBelow;

        const inModal = Boolean(anchor.closest('[aria-modal="true"]'));
        const availableHeight = Math.max(0, openUpward ? spaceAbove : spaceBelow);
        const nextStyle: CSSProperties = {
            position: "fixed",
            visibility: "visible",
            zIndex: (inModal ? "calc(var(--z-modal) + 20)" : "var(--z-dropdown)") as unknown as number,
            maxHeight: `${Math.min(maxPx, availableHeight)}px`
        };

        if (align === "end") {
            nextStyle.right = Math.max(viewportPaddingPx, window.innerWidth - rect.right);
        } else if (align === "center") {
            const centerX = rect.left + rect.width / 2;
            if (floatingWidth > 0) {
                const minLeft = viewportPaddingPx;
                const maxLeft = Math.max(minLeft, window.innerWidth - viewportPaddingPx - floatingWidth);
                nextStyle.left = Math.min(maxLeft, Math.max(minLeft, centerX - floatingWidth / 2));
            } else {
                nextStyle.left = centerX;
                nextStyle.transform = "translateX(-50%)";
            }
        } else if (!matchAnchorWidth && floatingWidth > 0) {
            const maxLeft = Math.max(
                viewportPaddingPx,
                window.innerWidth - viewportPaddingPx - floatingWidth
            );
            nextStyle.left = Math.min(maxLeft, Math.max(viewportPaddingPx, rect.left));
        } else {
            nextStyle.left = Math.max(viewportPaddingPx, rect.left);
        }

        if (matchAnchorWidth) {
            nextStyle.width = rect.width;
        }

        if (openUpward) {
            nextStyle.bottom = window.innerHeight - vRect.top + offsetPx;
        } else {
            nextStyle.top = vRect.bottom + offsetPx;
        }

        setFloatingStyle((prev) => (stylesEqual(prev, nextStyle) ? prev : nextStyle));
        setVariantClass(resolveVariantClass(anchor));
    }, [align, anchorRef, floatingRef, matchAnchorWidth, maxHeightRem, offsetRem, verticalAnchorRef]);

    useLayoutEffect(() => {
        if (!isOpen) {
            setFloatingStyle({position: "fixed", visibility: "hidden"});
            return;
        }
        updatePosition();
    }, [isOpen, updatePosition]);

    useEffect(() => {
        if (!isOpen) return;

        const floatingEl = floatingRef.current;
        const resizeObserver =
            typeof ResizeObserver !== "undefined" && floatingEl
                ? new ResizeObserver(() => updatePosition())
                : null;
        if (resizeObserver && floatingEl) {
            resizeObserver.observe(floatingEl);
        }

        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target as Node | null;
            if (anchorRef.current?.contains(target) || floatingRef.current?.contains(target)) {
                return;
            }
            onClose();
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onClose();
            }
        };

        window.addEventListener("scroll", updatePosition, {capture: true, passive: true});
        window.addEventListener("resize", updatePosition);
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown, true);

        return () => {
            resizeObserver?.disconnect();
            window.removeEventListener("scroll", updatePosition, {capture: true});
            window.removeEventListener("resize", updatePosition);
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown, true);
        };
    }, [anchorRef, floatingRef, isOpen, onClose, updatePosition]);

    const renderPortal = (content: ReactNode): ReactPortal | null => {
        if (!isOpen || typeof document === "undefined") {
            return null;
        }
        return createPortal(content, document.body);
    };

    return {
        floatingStyle,
        variantClass,
        renderPortal
    };
};
