import clsx from "clsx";
import {useEffect, useState} from "react";
import type {Variant} from "../../types/variant";
import {
    clampNumber,
    type ColorFormat,
    hslaToHsva,
    type HsvaColor,
    hsvaToHex,
    hsvaToHsla,
    hsvaToRgba,
    parseHexColor,
    rgbaToHsva
} from "../../utils/colorCodec";
import {FormatInput} from "../FormatInput/FormatInput";
import {InputLabel} from "../InputLabel/InputLabel";
import {NumberInput} from "../NumberInput/NumberInput";
import styles from "./ColorInputs.module.css";

/** Props for the ColorInputs format-specific manual color input group. */
export type ColorInputsProps = {
    format: ColorFormat;
    hsva: HsvaColor;
    showAlpha?: boolean;
    variant?: Variant;
    disabled?: boolean;
    readOnly?: boolean;
    onChange: (nextHsva: HsvaColor) => void;
    className?: string;
};

const hexPatternStandard = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const hexPatternWithAlpha = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/** Renders manual channel inputs (HEX, RGB, or HSL, plus optional Alpha %) matching the active ColorFormat. */
export const ColorInputs = ({
                                format,
                                hsva,
                                showAlpha = false,
                                variant = "inherit",
                                disabled = false,
                                readOnly = false,
                                onChange,
                                className
                            }: ColorInputsProps) => {
    const rgba = hsvaToRgba(hsva);
    const hsla = hsvaToHsla(hsva);
    const normalizedHex = hsvaToHex(hsva, showAlpha);
    const alphaPercent = Math.round(clampNumber(hsva.a, 0, 1) * 100);

    const [hexDraft, setHexDraft] = useState(normalizedHex);
    const [hexError, setHexError] = useState<string | undefined>(undefined);

    useEffect(() => {
        setHexDraft(normalizedHex);
        setHexError(undefined);
    }, [normalizedHex]);

    const handleHexChange = (raw: string) => {
        setHexDraft(raw);
        const cleaned = raw.trim().replace(/^#/, "");
        const validLengths = showAlpha ? [6, 8] : [6];
        if (validLengths.includes(cleaned.length) && /^[0-9a-fA-F]+$/.test(cleaned)) {
            const parsed = parseHexColor(cleaned);
            if (parsed) {
                setHexError(undefined);
                onChange(
                    rgbaToHsva(
                        {
                            ...parsed,
                            a: showAlpha ? parsed.a : hsva.a
                        },
                        hsva.h
                    )
                );
            }
        }
    };

    const handleHexLeave = (raw: string, isMatch: boolean) => {
        if (disabled || readOnly) {
            return;
        }
        const parsed = isMatch ? parseHexColor(raw) : null;
        if (!parsed) {
            setHexDraft(normalizedHex);
            setHexError(undefined);
            return;
        }
        const nextHsva = rgbaToHsva(
            {
                ...parsed,
                a: showAlpha ? parsed.a : hsva.a
            },
            hsva.h
        );
        setHexError(undefined);
        setHexDraft(hsvaToHex(nextHsva, showAlpha));
        onChange(nextHsva);
    };

    const handleRgbChannel = (channel: "r" | "g" | "b", nextValue: number | null) => {
        if (nextValue === null || disabled || readOnly) {
            return;
        }
        const clamped = clampNumber(Math.round(nextValue), 0, 255);
        onChange(
            rgbaToHsva(
                {
                    ...rgba,
                    [channel]: clamped
                },
                hsva.h
            )
        );
    };

    const handleHslChannel = (channel: "h" | "s" | "l", nextValue: number | null) => {
        if (nextValue === null || disabled || readOnly) {
            return;
        }
        const maxVal = channel === "h" ? 360 : 100;
        const clamped = clampNumber(Math.round(nextValue), 0, maxVal);
        onChange(
            hslaToHsva({
                ...hsla,
                [channel]: clamped
            })
        );
    };

    const handleAlphaChange = (nextPercent: number | null) => {
        if (nextPercent === null || disabled || readOnly) {
            return;
        }
        const clamped = clampNumber(Math.round(nextPercent), 0, 100);
        onChange({
            ...hsva,
            a: clamped / 100
        });
    };

    const alphaInput = showAlpha ? (
        <InputLabel label="ALPHA (%)" variant={variant}>
            <NumberInput
                value={alphaPercent}
                min={0}
                max={100}
                step={1}
                allowDecimal={false}
                allowNegative={false}
                disabled={disabled}
                readOnly={readOnly}
                onChange={handleAlphaChange}
            />
        </InputLabel>
    ) : null;

    return (
        <div
            className={clsx(
                styles.root,
                variant !== "inherit" && `variant-${variant}`,
                className
            )}
        >
            {format === "hex" && (
                <div className={styles.stack}>
                    <InputLabel label="HEX" error={hexError} variant={variant}>
                        <FormatInput
                            value={hexDraft}
                            pattern={showAlpha ? hexPatternWithAlpha : hexPatternStandard}
                            placeholder={showAlpha ? "#FACC14FF" : "#FACC14"}
                            disabled={disabled}
                            readOnly={readOnly}
                            maxLength={showAlpha ? 9 : 7}
                            onChange={handleHexChange}
                            onLeave={handleHexLeave}
                        />
                    </InputLabel>
                    {alphaInput}
                </div>
            )}

            {format === "rgb" && (
                <div className={styles.stack}>
                    <div className={styles.channelGrid}>
                        <InputLabel label="R (0–255)" variant={variant}>
                            <NumberInput
                                value={rgba.r}
                                min={0}
                                max={255}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleRgbChannel("r", val)}
                            />
                        </InputLabel>
                        <InputLabel label="G (0–255)" variant={variant}>
                            <NumberInput
                                value={rgba.g}
                                min={0}
                                max={255}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleRgbChannel("g", val)}
                            />
                        </InputLabel>
                        <InputLabel label="B (0–255)" variant={variant}>
                            <NumberInput
                                value={rgba.b}
                                min={0}
                                max={255}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleRgbChannel("b", val)}
                            />
                        </InputLabel>
                    </div>
                    {alphaInput}
                </div>
            )}

            {format === "hsl" && (
                <div className={styles.stack}>
                    <div className={styles.channelGrid}>
                        <InputLabel label="H (0–360)" variant={variant}>
                            <NumberInput
                                value={hsla.h}
                                min={0}
                                max={360}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleHslChannel("h", val)}
                            />
                        </InputLabel>
                        <InputLabel label="S (0–100%)" variant={variant}>
                            <NumberInput
                                value={hsla.s}
                                min={0}
                                max={100}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleHslChannel("s", val)}
                            />
                        </InputLabel>
                        <InputLabel label="L (0–100%)" variant={variant}>
                            <NumberInput
                                value={hsla.l}
                                min={0}
                                max={100}
                                step={1}
                                allowDecimal={false}
                                allowNegative={false}
                                disabled={disabled}
                                readOnly={readOnly}
                                onChange={(val) => handleHslChannel("l", val)}
                            />
                        </InputLabel>
                    </div>
                    {alphaInput}
                </div>
            )}
        </div>
    );
};
