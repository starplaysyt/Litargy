import calendarIcon from "./assets/calendar.svg";
import checkIcon from "./assets/check.svg";
import chevronDownIcon from "./assets/chevron-down.svg";
import clockIcon from "./assets/clock.svg";
import closeIcon from "./assets/close.svg";
import errorIcon from "./assets/error.svg";
import fallbackIcon from "./assets/fallback.svg";
import infoIcon from "./assets/info.svg";
import menuIcon from "./assets/menu.svg";
import searchIcon from "./assets/search.svg";
import warningIcon from "./assets/warning.svg";

/** Supported icon token names, including built-in Litargy icons and custom registered tokens. */
export type IconToken =
    | "calendar"
    | "check"
    | "close"
    | "chevron-down"
    | "clock"
    | "info"
    | "warning"
    | "error"
    | "search"
    | "menu"
    | (string & {});

const iconRegistry: Record<string, string> = {
    calendar: calendarIcon,
    check: checkIcon,
    close: closeIcon,
    "chevron-down": chevronDownIcon,
    clock: clockIcon,
    info: infoIcon,
    warning: warningIcon,
    error: errorIcon,
    search: searchIcon,
    menu: menuIcon
};

/** Registers or overrides an icon path in the Litargy icon registry by token key. */
export const useIconRegistry = (key: IconToken, path: string): void => {
    iconRegistry[key] = path;
};

/** Resolves an icon token to its registered path, or returns the built-in fallback icon path. */
export const useIcon = (token: IconToken): string => {
    return iconRegistry[token] ?? fallbackIcon;
};
