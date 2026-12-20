import {createContext, useContext} from "react";
import type {ControlSize} from "../Button/Button";

/** Orientation options for ToolBar and its child groups/separators. */
export type ToolBarOrientation = "horizontal" | "vertical";

/** Visual display styles for ToolBar. */
export type ToolBarAppearance =
    | "solid"
    | "elevated"
    | "floating"
    | "ghost"
    | "attached";

/** Shared layout context provided by ToolBar to nested ToolBarGroup and ToolBarSeparator components. */
export type ToolBarContextValue = {
    orientation: ToolBarOrientation;
    appearance: ToolBarAppearance;
    size: ControlSize;
};

/** React context storing active ToolBar orientation, appearance, and size. */
export const ToolBarContext = createContext<ToolBarContextValue>({
    orientation: "horizontal",
    appearance: "solid",
    size: "2"
});

/** Reads the enclosing ToolBarContext configuration. */
export const useToolBarContext = (): ToolBarContextValue => {
    return useContext(ToolBarContext);
};
