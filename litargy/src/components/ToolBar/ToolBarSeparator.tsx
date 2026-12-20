import clsx from "clsx";
import {type ToolBarOrientation, useToolBarContext} from "./ToolBarContext";
import styles from "./ToolBarSeparator.module.css";

/** Props for the ToolBarSeparator subcomponent. */
export type ToolBarSeparatorProps = {
    orientation?: ToolBarOrientation;
    className?: string;
};

/** Renders a hairline separator automatically oriented perpendicular to its enclosing ToolBar. */
export const ToolBarSeparator = ({
                                     orientation,
                                     className
                                 }: ToolBarSeparatorProps) => {
    const ctx = useToolBarContext();
    const barOrientation = orientation ?? ctx.orientation;
    const lineOrientation =
        barOrientation === "horizontal" ? "vertical" : "horizontal";

    return (
        <div
            role="separator"
            aria-orientation={lineOrientation}
            className={clsx(
                lineOrientation === "vertical" ? styles.vertical : styles.horizontal,
                className
            )}
        />
    );
};
