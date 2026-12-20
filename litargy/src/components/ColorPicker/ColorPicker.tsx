import clsx from "clsx";
import {useEffect, useMemo, useState} from "react";
import type {Variant} from "../../types/variant";
import {
    type ColorFormat,
    formatHslString,
    formatRgbString,
    hslaToHsva,
    type HsvaColor,
    hsvaToHex,
    hsvaToHsla,
    hsvaToRgba,
    parseColorString,
    rgbaToHsva
} from "../../utils/colorCodec";
import {ColorArea} from "../ColorArea/ColorArea";
import {ColorInputs} from "../ColorInputs/ColorInputs";
import {ColorSlider} from "../ColorSlider/ColorSlider";
import {SegmentedControl, type SegmentedControlOption} from "../SegmentedControl/SegmentedControl";
import styles from "./ColorPicker.module.css";

/** Props for the ColorPicker composite component. */
export type ColorPickerProps = {
    value?: string;
    defaultValue?: string;
    format?: ColorFormat;
    defaultFormat?: ColorFormat;
    showAlpha?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    onChange?: (hex: string) => void;
    onFormatChange?: (format: ColorFormat) => void;
    className?: string;
};

const formatOptions: SegmentedControlOption<ColorFormat>[] = [
    {value: "hex", label: "HEX"},
    {value: "rgb", label: "RGB"},
    {value: "hsl", label: "HSL"}
];

const parseInitialHsva = (input?: string): HsvaColor => {
    const parsed = input ? parseColorString(input) : null;
    if (parsed) {
        return rgbaToHsva(parsed, 0);
    }
    return {h: 48, s: 92, v: 98, a: 1};
};

/** Renders a full color picker combining a 2D ColorArea, format-linked ColorSliders, format SegmentedControl, and manual ColorInputs. */
export const ColorPicker = ({
                                value,
                                defaultValue = "#FACC14",
                                format,
                                defaultFormat = "hex",
                                showAlpha = false,
                                variant = "inherit",
                                disabled = false,
                                readOnly = false,
                                onChange,
                                onFormatChange,
                                className
                            }: ColorPickerProps) => {
    const isValueControlled = value !== undefined;
    const isFormatControlled = format !== undefined;

    const [hsva, setHsva] = useState<HsvaColor>(() =>
        parseInitialHsva(isValueControlled ? value : defaultValue)
    );
    const [internalFormat, setInternalFormat] = useState<ColorFormat>(defaultFormat);

    const activeFormat = isFormatControlled ? format : internalFormat;

    useEffect(() => {
        if (!isValueControlled || value === undefined) {
            return;
        }
        const parsedExternal = parseColorString(value);
        if (!parsedExternal) {
            return;
        }
        setHsva((prev) => {
            const prevHex = hsvaToHex(prev, showAlpha);
            const nextHsva = rgbaToHsva(
                {
                    ...parsedExternal,
                    a: showAlpha ? parsedExternal.a : 1
                },
                prev.h
            );
            const nextHex = hsvaToHex(nextHsva, showAlpha);
            return prevHex === nextHex ? prev : nextHsva;
        });
    }, [isValueControlled, showAlpha, value]);

    const commitHsva = (nextHsva: HsvaColor) => {
        if (disabled || readOnly) {
            return;
        }
        const normalized: HsvaColor = showAlpha ? nextHsva : {...nextHsva, a: 1};
        setHsva(normalized);
        onChange?.(hsvaToHex(normalized, showAlpha));
    };

    const handleFormatChange = (nextFormat: ColorFormat) => {
        if (!isFormatControlled) {
            setInternalFormat(nextFormat);
        }
        onFormatChange?.(nextFormat);
    };

    const rgba = useMemo(() => hsvaToRgba(hsva), [hsva]);
    const hsla = useMemo(() => hsvaToHsla(hsva), [hsva]);
    const hexOutput = useMemo(() => hsvaToHex(hsva, showAlpha), [hsva, showAlpha]);
    const alphaPercent = Math.round(hsva.a * 100);

    const solidRgb = `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})`;
    const previewCss = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${showAlpha ? Math.round(hsva.a * 100) / 100 : 1})`;

    const formattedSummary =
        activeFormat === "rgb"
            ? formatRgbString(rgba, showAlpha)
            : activeFormat === "hsl"
                ? formatHslString(hsla, showAlpha)
                : hexOutput;

    return (
        <div
            className={clsx(
                styles.root,
                disabled && styles.disabled,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            <div className={styles.leftColumn}>
                <ColorArea
                    hue={hsva.h}
                    saturation={hsva.s}
                    value={hsva.v}
                    disabled={disabled}
                    readOnly={readOnly}
                    onChange={(nextS, nextV) =>
                        commitHsva({...hsva, s: nextS, v: nextV})
                    }
                />

                <div className={styles.sliders}>
                    {activeFormat === "hex" && (
                        <ColorSlider
                            channel="hue"
                            label="HUE"
                            valueText={`${Math.round(hsva.h)}°`}
                            value={hsva.h}
                            disabled={disabled}
                            readOnly={readOnly}
                            onChange={(nextHue) => commitHsva({...hsva, h: nextHue})}
                        />
                    )}

                    {activeFormat === "rgb" && (
                        <>
                            <ColorSlider
                                channel="red"
                                label="RED"
                                valueText={String(rgba.r)}
                                value={rgba.r}
                                trackBackground={`linear-gradient(to right, rgb(0, ${rgba.g}, ${rgba.b}), rgb(255, ${rgba.g}, ${rgba.b}))`}
                                thumbColor={solidRgb}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextR) =>
                                    commitHsva(rgbaToHsva({...rgba, r: nextR}, hsva.h))
                                }
                            />
                            <ColorSlider
                                channel="green"
                                label="GREEN"
                                valueText={String(rgba.g)}
                                value={rgba.g}
                                trackBackground={`linear-gradient(to right, rgb(${rgba.r}, 0, ${rgba.b}), rgb(${rgba.r}, 255, ${rgba.b}))`}
                                thumbColor={solidRgb}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextG) =>
                                    commitHsva(rgbaToHsva({...rgba, g: nextG}, hsva.h))
                                }
                            />
                            <ColorSlider
                                channel="blue"
                                label="BLUE"
                                valueText={String(rgba.b)}
                                value={rgba.b}
                                trackBackground={`linear-gradient(to right, rgb(${rgba.r}, ${rgba.g}, 0), rgb(${rgba.r}, ${rgba.g}, 255))`}
                                thumbColor={solidRgb}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextB) =>
                                    commitHsva(rgbaToHsva({...rgba, b: nextB}, hsva.h))
                                }
                            />
                        </>
                    )}

                    {activeFormat === "hsl" && (
                        <>
                            <ColorSlider
                                channel="hue"
                                label="HUE"
                                valueText={`${hsla.h}°`}
                                value={hsla.h}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextH) =>
                                    commitHsva(hslaToHsva({...hsla, h: nextH}))
                                }
                            />
                            <ColorSlider
                                channel="saturation"
                                label="SATURATION"
                                valueText={`${hsla.s}%`}
                                value={hsla.s}
                                trackBackground={`linear-gradient(to right, hsl(${hsla.h}, 0%, ${hsla.l}%), hsl(${hsla.h}, 100%, ${hsla.l}%))`}
                                thumbColor={solidRgb}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextS) =>
                                    commitHsva(hslaToHsva({...hsla, s: nextS}))
                                }
                            />
                            <ColorSlider
                                channel="lightness"
                                label="LIGHTNESS"
                                valueText={`${hsla.l}%`}
                                value={hsla.l}
                                trackBackground={`linear-gradient(to right, #000000 0%, hsl(${hsla.h}, ${hsla.s}%, 50%) 50%, #ffffff 100%)`}
                                thumbColor={solidRgb}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(nextL) =>
                                    commitHsva(hslaToHsva({...hsla, l: nextL}))
                                }
                            />
                        </>
                    )}

                    {showAlpha && (
                        <ColorSlider
                            channel="alpha"
                            label="ALPHA"
                            valueText={`${alphaPercent}%`}
                            value={alphaPercent}
                            trackBackground={`linear-gradient(to right, rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 0), rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, 1))`}
                            thumbColor={previewCss}
                            disabled={disabled}
                            readOnly={readOnly}
                            onChange={(nextPercent) =>
                                commitHsva({...hsva, a: nextPercent / 100})
                            }
                        />
                    )}
                </div>
            </div>

            <div className={styles.rightColumn}>
                <div className={styles.previewCard}>
                    <div className={styles.swatchChecker}>
                        <div
                            className={styles.swatchFill}
                            style={{backgroundColor: previewCss}}
                        />
                    </div>
                    <div className={styles.previewMeta}>
            <span className={clsx("font-base", styles.hexReadout)}>
              {hexOutput}
            </span>
                        <span className={clsx("font-small", styles.subReadout)}>
              {formattedSummary}
            </span>
                    </div>
                </div>

                <SegmentedControl<ColorFormat>
                    options={formatOptions}
                    value={activeFormat}
                    appearance="joined"
                    size="1"
                    fullWidth
                    variant={variant}
                    disabled={disabled}
                    ariaLabel="Color input format"
                    onChange={handleFormatChange}
                />

                <ColorInputs
                    format={activeFormat}
                    hsva={hsva}
                    showAlpha={showAlpha}
                    variant={variant}
                    disabled={disabled}
                    readOnly={readOnly}
                    onChange={commitHsva}
                />
            </div>
        </div>
    );
};
