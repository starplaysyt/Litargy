import {type ReactNode, useCallback, useMemo, useState} from "react";
import {type HotkeyBindings, HotkeyBindingsContext} from "./HotkeyBindingsContext";

/** Props for the shared hotkey bindings provider. */
export type HotkeyBindingsProviderProps = {
    children?: ReactNode;
    initialBindings?: HotkeyBindings;
};

/** Owns the application-wide in-memory map of actions to shortcuts. */
export const HotkeyBindingsProvider = ({children, initialBindings = {}}: HotkeyBindingsProviderProps) => {
    const [bindings, setBindings] = useState<HotkeyBindings>(() => ({...initialBindings}));
    const setBinding = useCallback((action: string, shortcut: string) => {
        setBindings((current) => ({...current, [action]: shortcut}));
    }, []);
    const replaceBindings = useCallback((next: HotkeyBindings) => setBindings({...next}), []);
    const value = useMemo(() => ({bindings, setBinding, replaceBindings}), [bindings, setBinding, replaceBindings]);
    return <HotkeyBindingsContext.Provider value={value}>{children}</HotkeyBindingsContext.Provider>;
};
