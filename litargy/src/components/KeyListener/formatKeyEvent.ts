import {isApplePlatform} from "../../utils/hotkeyPlatform";

export const formatKeyEvent = (event: KeyboardEvent): string | null => {
    if (event.isComposing || !event.code || event.code === "Unidentified" || /^(Control|Shift|Alt|Meta)(Left|Right)$/.test(event.code)) return null;
    const apple = isApplePlatform();
    const modifiers: string[] = [];
    if (apple ? event.metaKey : event.ctrlKey) modifiers.push("Mod");
    if (apple && event.ctrlKey) modifiers.push("Ctrl");
    if (!apple && event.metaKey) modifiers.push("Meta");
    if (event.altKey) modifiers.push("Alt");
    if (event.shiftKey) modifiers.push("Shift");
    return [...modifiers, event.code].join("+");
};
