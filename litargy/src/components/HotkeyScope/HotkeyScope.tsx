import {type ReactNode, useContext, useEffect, useRef} from "react";
import {HotkeyContext, type HotkeyNode} from "./HotkeyContext";
import {dispatchHotkey} from "./hotkeyMatching";
import styles from "./HotkeyScope.module.css";
import {useHotkeyBindings} from "../../hooks/useHotkeyBindings";

/** Props for a focus-based hotkey scope. */
export type HotkeyScopeProps = {
    children?: ReactNode;
    isolated?: boolean;
    className?: string;
};

/** Provides named keyboard bindings to a focus-based scope. */
export const HotkeyScope = ({children, isolated = false, className}: HotkeyScopeProps) => {
    const parent = useContext(HotkeyContext);
    const {bindings} = useHotkeyBindings();
    const nodeRef = useRef<HotkeyNode | null>(null);
    if (!nodeRef.current) {
        nodeRef.current = {
            parent,
            element: null,
            isolated,
            bindings,
            handlers: new Set(),
            nodes: parent?.nodes ?? new Set(),
            focus: parent?.focus ?? {target: null, node: null}
        };
    }
    const node = nodeRef.current;
    node.parent = parent;
    node.isolated = isolated;
    node.bindings = bindings;

    useEffect(() => {
        node.nodes.add(node);
        if (node.parent) return () => {
            node.nodes.delete(node);
        };
        const listener = (event: KeyboardEvent) => dispatchHotkey(node, event);
        document.addEventListener("keydown", listener);
        return () => {
            node.nodes.delete(node);
            document.removeEventListener("keydown", listener);
        };
    }, [node]);

    return <HotkeyContext.Provider value={node}>
        <div ref={(element) => {
            node.element = element;
        }} onFocus={(event) => {
            if (node.focus.target !== event.target) {
                node.focus.target = event.target;
                node.focus.node = node;
            }
        }} className={[styles.scope, className].filter(Boolean).join(" ")} tabIndex={-1}
             data-hotkey-isolated={isolated ? "true" : undefined}>
            {children}
        </div>
    </HotkeyContext.Provider>;
};
