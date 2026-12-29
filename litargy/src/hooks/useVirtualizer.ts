import {type RefObject, useEffect, useMemo, useState} from "react";

/**
 * Starts watching the container element, and calculates array slice for virtual rendering.
 * @param count - Total amount of records
 * @param itemHeight - Height of a single record
 * @param containerRef - Reference on the visible container
 * @param bufferSize - Sets count of hidden elements, helps to hide whitespaces during scrolling, divided by half for top and bottom elements
 */
export const useVirtualizer =
    (count: number, itemHeight: number, containerRef: RefObject<HTMLElement | null>, bufferSize: number = 10) => {
    const [containerSize, setContainerSize] = useState(0);
    const [scrollOffset, setScrollOffset] = useState(0);

    useEffect(() => {
        const element = containerRef.current;
        if (!element) return;

        // Observer setup
        const observer = new ResizeObserver(([entry]) => {
            if (entry) {
                setContainerSize(entry.contentRect.height);
            }
        });
        observer.observe(element);

        // Scroll behavior
        let rafId: number | null = null;
        const onScroll = () => {
            if (rafId !== null) return;

            rafId = requestAnimationFrame(() => {
                setScrollOffset(element.scrollTop);
                rafId = null;
            });
        };

        setScrollOffset(element.scrollTop);
        element.addEventListener("scroll", onScroll, {passive: true})

        return () => {
            observer.disconnect();
            element.removeEventListener("scroll", onScroll);
            if (rafId !== null) cancelAnimationFrame(rafId);
        };
    }, [containerRef])

    return useMemo(() => {
        const firstIndex = Math.floor(scrollOffset / itemHeight);
        const visibleCount = Math.ceil(containerSize / itemHeight);
        const lastIndex = firstIndex + visibleCount;
        const bufferPart = Math.floor(bufferSize / 2);

        const bufStart = Math.max(0, firstIndex - bufferPart);
        const bufEnd = Math.min(count, lastIndex + bufferPart);

        return {sliceStart: bufStart, sliceEnd: bufEnd};
    }, [scrollOffset, itemHeight, containerSize, bufferSize, count]);
}