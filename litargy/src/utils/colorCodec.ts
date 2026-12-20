/** Supported color editor formats in ColorPicker and ColorInputs. */
export type ColorFormat = "hex" | "rgb" | "hsl";

/** RGBA color representation with RGB in 0..255 and alpha in 0..1. */
export type RgbaColor = {
    r: number;
    g: number;
    b: number;
    a: number;
};

/** HSLA color representation with H in 0..360, S/L in 0..100, and alpha in 0..1. */
export type HslaColor = {
    h: number;
    s: number;
    l: number;
    a: number;
};

/** HSVA color representation with H in 0..360, S/V in 0..100, and alpha in 0..1. */
export type HsvaColor = {
    h: number;
    s: number;
    v: number;
    a: number;
};

/** Clamps a numeric value to the inclusive [min, max] range. */
export const clampNumber = (value: number, min: number, max: number): number => {
    if (!Number.isFinite(value)) {
        return min;
    }
    return Math.min(Math.max(value, min), max);
};

const toHexByte = (value: number): string => {
    return Math.round(clampNumber(value, 0, 255))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
};

/** Converts HSVA channels into RGBA channels. */
export const hsvaToRgba = ({h, s, v, a}: HsvaColor): RgbaColor => {
    const hue = ((h % 360) + 360) % 360;
    const sat = clampNumber(s, 0, 100) / 100;
    const val = clampNumber(v, 0, 100) / 100;
    const alpha = clampNumber(a, 0, 1);

    const c = val * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = val - c;

    let rPrime = 0;
    let gPrime = 0;
    let bPrime = 0;

    if (hue < 60) {
        rPrime = c;
        gPrime = x;
    } else if (hue < 120) {
        rPrime = x;
        gPrime = c;
    } else if (hue < 180) {
        gPrime = c;
        bPrime = x;
    } else if (hue < 240) {
        gPrime = x;
        bPrime = c;
    } else if (hue < 300) {
        rPrime = x;
        bPrime = c;
    } else {
        rPrime = c;
        bPrime = x;
    }

    return {
        r: Math.round((rPrime + m) * 255),
        g: Math.round((gPrime + m) * 255),
        b: Math.round((bPrime + m) * 255),
        a: alpha
    };
};

/** Converts RGBA channels into HSVA channels, preserving fallbackHue for achromatic colors. */
export const rgbaToHsva = (
    {r, g, b, a}: RgbaColor,
    fallbackHue = 0
): HsvaColor => {
    const red = clampNumber(r, 0, 255) / 255;
    const green = clampNumber(g, 0, 255) / 255;
    const blue = clampNumber(b, 0, 255) / 255;
    const alpha = clampNumber(a, 0, 1);

    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;

    let hue = fallbackHue;
    if (delta > 0) {
        if (max === red) {
            hue = 60 * (((green - blue) / delta) % 6);
        } else if (max === green) {
            hue = 60 * ((blue - red) / delta + 2);
        } else {
            hue = 60 * ((red - green) / delta + 4);
        }
        if (hue < 0) {
            hue += 360;
        }
    }

    const sat = max === 0 ? 0 : (delta / max) * 100;
    const val = max * 100;

    return {
        h: Math.round(hue * 100) / 100,
        s: Math.round(sat * 100) / 100,
        v: Math.round(val * 100) / 100,
        a: alpha
    };
};

/** Converts RGBA channels into HSLA channels, preserving fallbackHue for achromatic colors. */
export const rgbaToHsla = (
    {r, g, b, a}: RgbaColor,
    fallbackHue = 0
): HslaColor => {
    const red = clampNumber(r, 0, 255) / 255;
    const green = clampNumber(g, 0, 255) / 255;
    const blue = clampNumber(b, 0, 255) / 255;
    const alpha = clampNumber(a, 0, 1);

    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    const lightness = (max + min) / 2;

    let hue = fallbackHue;
    if (delta > 0) {
        if (max === red) {
            hue = 60 * (((green - blue) / delta) % 6);
        } else if (max === green) {
            hue = 60 * ((blue - red) / delta + 2);
        } else {
            hue = 60 * ((red - green) / delta + 4);
        }
        if (hue < 0) {
            hue += 360;
        }
    }

    const saturation =
        delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

    return {
        h: Math.round(hue),
        s: Math.round(saturation * 100),
        l: Math.round(lightness * 100),
        a: alpha
    };
};

/** Converts HSLA channels into RGBA channels. */
export const hslaToRgba = ({h, s, l, a}: HslaColor): RgbaColor => {
    const hue = ((h % 360) + 360) % 360;
    const sat = clampNumber(s, 0, 100) / 100;
    const light = clampNumber(l, 0, 100) / 100;
    const alpha = clampNumber(a, 0, 1);

    const c = (1 - Math.abs(2 * light - 1)) * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = light - c / 2;

    let rPrime = 0;
    let gPrime = 0;
    let bPrime = 0;

    if (hue < 60) {
        rPrime = c;
        gPrime = x;
    } else if (hue < 120) {
        rPrime = x;
        gPrime = c;
    } else if (hue < 180) {
        gPrime = c;
        bPrime = x;
    } else if (hue < 240) {
        gPrime = x;
        bPrime = c;
    } else if (hue < 300) {
        rPrime = x;
        bPrime = c;
    } else {
        rPrime = c;
        bPrime = x;
    }

    return {
        r: Math.round((rPrime + m) * 255),
        g: Math.round((gPrime + m) * 255),
        b: Math.round((bPrime + m) * 255),
        a: alpha
    };
};

/** Converts HSVA channels directly into HSLA channels while preserving hue. */
export const hsvaToHsla = (hsva: HsvaColor): HslaColor => {
    const rgba = hsvaToRgba(hsva);
    return rgbaToHsla(rgba, hsva.h);
};

/** Converts HSLA channels directly into HSVA channels while preserving hue. */
export const hslaToHsva = (hsla: HslaColor): HsvaColor => {
    const rgba = hslaToRgba(hsla);
    return rgbaToHsva(rgba, hsla.h);
};

/** Formats RGBA channels as uppercase #RRGGBB or #RRGGBBAA hex string. */
export const rgbaToHex = (rgba: RgbaColor, includeAlpha = false): string => {
    const base = `#${toHexByte(rgba.r)}${toHexByte(rgba.g)}${toHexByte(rgba.b)}`;
    if (!includeAlpha) {
        return base;
    }
    return `${base}${toHexByte(rgba.a * 255)}`;
};

/** Formats HSVA channels as uppercase #RRGGBB or #RRGGBBAA hex string. */
export const hsvaToHex = (hsva: HsvaColor, includeAlpha = false): string => {
    return rgbaToHex(hsvaToRgba(hsva), includeAlpha);
};

/** Parses #RGB, #RGBA, #RRGGBB, or #RRGGBBAA strings (with or without leading #) into RGBA. */
export const parseHexColor = (input: string): RgbaColor | null => {
    const cleaned = input.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]+$/.test(cleaned)) {
        return null;
    }

    if (cleaned.length === 3 || cleaned.length === 4) {
        const r = Number.parseInt(cleaned[0] + cleaned[0], 16);
        const g = Number.parseInt(cleaned[1] + cleaned[1], 16);
        const b = Number.parseInt(cleaned[2] + cleaned[2], 16);
        const a = cleaned.length === 4 ? Number.parseInt(cleaned[3] + cleaned[3], 16) / 255 : 1;
        return {r, g, b, a};
    }

    if (cleaned.length === 6 || cleaned.length === 8) {
        const r = Number.parseInt(cleaned.slice(0, 2), 16);
        const g = Number.parseInt(cleaned.slice(2, 4), 16);
        const b = Number.parseInt(cleaned.slice(4, 6), 16);
        const a = cleaned.length === 8 ? Number.parseInt(cleaned.slice(6, 8), 16) / 255 : 1;
        return {r, g, b, a};
    }

    return null;
};

/** Parses hex, rgb(), rgba(), hsl(), or hsla() strings into RGBA channels. */
export const parseColorString = (input: string): RgbaColor | null => {
    const trimmed = input.trim();
    if (!trimmed) {
        return null;
    }

    const hex = parseHexColor(trimmed);
    if (hex) {
        return hex;
    }

    const rgbMatch = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(\d*(?:\.\d+)?))?\s*\)$/i.exec(
        trimmed
    );
    if (rgbMatch) {
        return {
            r: clampNumber(Number(rgbMatch[1]), 0, 255),
            g: clampNumber(Number(rgbMatch[2]), 0, 255),
            b: clampNumber(Number(rgbMatch[3]), 0, 255),
            a: rgbMatch[4] !== undefined ? clampNumber(Number(rgbMatch[4]), 0, 1) : 1
        };
    }

    const hslMatch = /^hsla?\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%(?:\s*,\s*(\d*(?:\.\d+)?))?\s*\)$/i.exec(
        trimmed
    );
    if (hslMatch) {
        return hslaToRgba({
            h: Number(hslMatch[1]),
            s: clampNumber(Number(hslMatch[2]), 0, 100),
            l: clampNumber(Number(hslMatch[3]), 0, 100),
            a: hslMatch[4] !== undefined ? clampNumber(Number(hslMatch[4]), 0, 1) : 1
        });
    }

    return null;
};

/** Formats RGBA channels as a CSS rgb() or rgba() string. */
export const formatRgbString = (rgba: RgbaColor, includeAlpha = true): string => {
    const r = Math.round(clampNumber(rgba.r, 0, 255));
    const g = Math.round(clampNumber(rgba.g, 0, 255));
    const b = Math.round(clampNumber(rgba.b, 0, 255));
    const a = Math.round(clampNumber(rgba.a, 0, 1) * 100) / 100;
    return includeAlpha ? `rgba(${r}, ${g}, ${b}, ${a})` : `rgb(${r}, ${g}, ${b})`;
};

/** Formats HSLA channels as a CSS hsl() or hsla() string. */
export const formatHslString = (hsla: HslaColor, includeAlpha = true): string => {
    const h = Math.round(((hsla.h % 360) + 360) % 360);
    const s = Math.round(clampNumber(hsla.s, 0, 100));
    const l = Math.round(clampNumber(hsla.l, 0, 100));
    const a = Math.round(clampNumber(hsla.a, 0, 1) * 100) / 100;
    return includeAlpha ? `hsla(${h}, ${s}%, ${l}%, ${a})` : `hsl(${h}, ${s}%, ${l}%)`;
};
