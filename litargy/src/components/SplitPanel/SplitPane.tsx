import type {ReactNode} from "react";

/** Props for an optional SplitPane child inside SplitPanel to configure per-pane sizing and collapse behavior. */
export type SplitPaneProps = {
    children: ReactNode;
    defaultSize?: number;
    minSize?: number;
    maxSize?: number;
    collapsible?: boolean;
    className?: string;
};

/** Optional wrapper defining per-pane percentage defaultSize, pixel min/max bounds, and collapsibility inside SplitPanel. */
export const SplitPane = ({children}: SplitPaneProps) => {
    return <>{children}</>;
};
