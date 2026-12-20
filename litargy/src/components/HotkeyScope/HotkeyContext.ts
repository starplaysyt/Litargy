import {createContext} from "react";

export type HotkeyOptions = {
    enabled?: boolean;
    preventDefault?: boolean;
    allowRepeat?: boolean;
    exact?: boolean;
};

export type HotkeyBinding = {
    action: string;
    handler: (event: KeyboardEvent) => void;
    options: HotkeyOptions;
};

export type HotkeyNode = {
    parent: HotkeyNode | null;
    element: HTMLElement | null;
    isolated: boolean;
    bindings: Record<string, string>;
    handlers: Set<HotkeyBinding>;
    nodes: Set<HotkeyNode>;
    focus: { target: EventTarget | null; node: HotkeyNode | null };
};

export const HotkeyContext = createContext<HotkeyNode | null>(null);
