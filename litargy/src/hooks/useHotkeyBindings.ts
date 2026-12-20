import {useContext} from "react";
import {HotkeyBindingsContext} from "../components/HotkeyBindings/HotkeyBindingsContext";

/** Accesses the shared hotkey bindings and their setters. */
export const useHotkeyBindings = () => {
    const context = useContext(HotkeyBindingsContext);
    if (!context) throw new Error("useHotkeyBindings requires a HotkeyBindingsProvider");
    return context;
};
