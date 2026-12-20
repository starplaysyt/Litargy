import {useContext, useEffect, useRef} from "react";
import {HotkeyContext, type HotkeyOptions} from "../components/HotkeyScope/HotkeyContext";

/** Registers a named action in the nearest hotkey scope. */
export const useHotkeys = (action: string, handler: (event: KeyboardEvent) => void, options: HotkeyOptions = {}) => {
    const scope = useContext(HotkeyContext);
    const handlerRef = useRef(handler);
    const optionsRef = useRef(options);
    handlerRef.current = handler;
    optionsRef.current = options;
    useEffect(() => {
        if (!scope) throw new Error("useHotkeys requires a HotkeyScope");
        const binding = {
            action, handler: (event: KeyboardEvent) => handlerRef.current(event), get options() {
                return optionsRef.current;
            }
        };
        scope.handlers.add(binding);
        return () => {
            scope.handlers.delete(binding);
        };
    }, [scope, action]);
};

export type {HotkeyOptions} from "../components/HotkeyScope/HotkeyContext";
