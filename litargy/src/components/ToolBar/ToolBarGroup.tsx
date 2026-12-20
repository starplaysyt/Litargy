import clsx from "clsx";
import type {ReactNode} from "react";
import type {SpaceToken} from "../../types/layout";
import {type ToolBarOrientation, useToolBarContext} from "./ToolBarContext";
import styles from "./ToolBarGroup.module.css";

/** Props for the ToolBarGroup subcomponent. */
export type ToolBarGroupProps = {
    children: ReactNode;
    orientation?: ToolBarOrientation;
    joined?: boolean;
    gap?: SpaceToken;
    label?: string;
    className?: string;
};

/** Groups related tools inside a ToolBar, inheriting orientation and supporting optional joined tray styling. */
export const ToolBarGroup = ({
                                 children,
                                 orientation,
                                 joined = false,
                                 gap,
                                 label,
                                 className
                             }: ToolBarGroupProps) => {
    const ctx = useToolBarContext();
    const activeOrientation = orientation ?? ctx.orientation;
    const resolvedGap: SpaceToken = gap ?? (joined ? "0" : "1");

    return (
        <div
            role="group"
            aria-label={label}
            className={clsx(
                styles.group,
                styles[`orientation-${activeOrientation}`],
                !joined && styles[`gap-${resolvedGap}`],
                joined && styles.joined,
                className
            )}
        >
            {label && (
                <span className={clsx("font-small-uppercase", styles.label)}>
          {label}
        </span>
            )}
            <div
                className={clsx(
                    styles.items,
                    styles[`orientation-${activeOrientation}`],
                    !joined && styles[`gap-${resolvedGap}`],
                    joined && styles.itemsJoined
                )}
            >
                {children}
            </div>
        </div>
    );
};
