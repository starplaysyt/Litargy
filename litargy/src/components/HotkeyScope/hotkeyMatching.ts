import type {HotkeyNode, HotkeyOptions} from "./HotkeyContext";
import {isApplePlatform} from "../../utils/hotkeyPlatform";

const matches = (shortcut: string, event: KeyboardEvent, options: HotkeyOptions) => {
    const parts = shortcut.split("+").map((part) => part.trim()).filter(Boolean);
    const key = parts.pop();
    if (!key || key.toLowerCase() !== event.code.toLowerCase()) return false;
    const modifiers = new Set(parts.map((part) => part.toLowerCase()));
    if ([...modifiers].some((part) => !["ctrl", "control", "alt", "shift", "meta", "mod"].includes(part))) return false;
    const mac = isApplePlatform();
    const expected = {
        ctrl: modifiers.has("ctrl") || modifiers.has("control") || (modifiers.has("mod") && !mac),
        meta: modifiers.has("meta") || (modifiers.has("mod") && mac),
        alt: modifiers.has("alt"),
        shift: modifiers.has("shift")
    };
    return ([[event.ctrlKey, expected.ctrl], [event.metaKey, expected.meta], [event.altKey, expected.alt], [event.shiftKey, expected.shift]] as [boolean, boolean][])
        .every(([actual, required]) => required ? actual : options.exact === false || !actual);
};

export const dispatchHotkey = (root: HotkeyNode, event: KeyboardEvent) => {
    if (event.isComposing || event.defaultPrevented) return;
    const target = event.target;
    let active = root;
    let depth = -1;
    for (const node of root.nodes) {
        if (!(target instanceof Node) || !node.element?.contains(target)) continue;
        let level = 0;
        for (let parent = node.parent; parent; parent = parent.parent) level++;
        if (level > depth) {
            active = node;
            depth = level;
        }
    }
    if (root.focus.target === target && root.focus.node && root.nodes.has(root.focus.node)) active = root.focus.node;
    let current: HotkeyNode | null = active;
    while (current) {
        const matching = [...current.handlers].filter(({action, options}) => {
            const shortcut = root.bindings[action];
            return options.enabled !== false && (!event.repeat || options.allowRepeat === true) && !!shortcut && matches(shortcut, event, options);
        });
        if (matching.length) {
            for (const binding of matching) {
                if (binding.options.preventDefault) event.preventDefault();
                binding.handler(event);
            }
            return;
        }
        if (current.isolated) return;
        current = current.parent;
    }
};
