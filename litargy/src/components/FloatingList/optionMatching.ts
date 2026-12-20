import type {FloatingListOption} from "./FloatingList";

type SearchOption = string | FloatingListOption;

const labelOf = (option: SearchOption) => typeof option === "string" ? option : option.label;

export const filterOptions = <T extends SearchOption>(options: T[], query: string): T[] => {
    const prefix = query.toLowerCase();
    return options.filter((option) => labelOf(option).toLowerCase().startsWith(prefix));
};

export const findUniqueExactOption = <T extends SearchOption>(options: T[], query: string): T | undefined => {
    if (!query) return undefined;
    const value = query.toLowerCase();
    const matches = options.filter((option) => labelOf(option).toLowerCase() === value);
    return matches.length === 1 ? matches[0] : undefined;
};
