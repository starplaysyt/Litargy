import {createContext} from "react";

/** Named physical-key bindings shared by hotkey scopes. */
export type HotkeyBindings = Record<string, string>;

/** Public access to the shared hotkey bindings. */
export type HotkeyBindingsContextValue = {
    bindings: HotkeyBindings;
    setBinding: (action: string, shortcut: string) => void;
    replaceBindings: (bindings: HotkeyBindings) => void;
};

export const HotkeyBindingsContext = createContext<HotkeyBindingsContextValue | null>(null);
