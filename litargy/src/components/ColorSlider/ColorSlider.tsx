import clsx from "clsx";
import {type KeyboardEvent, type PointerEvent, useRef} from "react";
import {clampNumber} from "../../utils/colorCodec";
import styles from "./ColorSlider.module.css";

/** Channel preset identifiers supported by ColorSlider. */
export type ColorSliderChannel =
    | "hue"
    | "alpha"
    | "red"
    | "green"
    | "blue"
    | "saturation"
    | "lightness"
    | "custom";

/** Props for the 1D ColorSlider channel slider component. */
export type ColorSliderProps = {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    channel?: ColorSliderChannel;
    trackBackground?: string;
    thumbColor?: string;
    label?: string;
    valueText?: string;
    disabled?: boolean;
    readOnly?: boolean;
    ariaLabel?: string;
    onChange?: (value: number) => void;
    className?: string;
};

const channelBoundsMap: Record<ColorSliderChannel, { min: number; max: number }> = {
    hue: {min: 0, max: 360},
    alpha: {min: 0, max: 100},
    red: {min: 0, max: 255},
    green: {min: 0, max: 255},
    blue: {min: 0, max: 255},
    saturation: {min: 0, max: 100},
    lightness: {min: 0, max: 100},
    custom: {min: 0, max: 100}
};

const hueRainbowGradient =
    "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)";

/** Renders a 1D color channel slider supporting hue, alpha checkerboard, RGB, HSL, or custom gradients. */
export const ColorSlider = ({
                                value,
                                min,
                                max,
                                step = 1,
                                channel = "custom",
                                trackBackground,
                                thumbColor,
                                label,
                                valueText,
                                disabled = false,
                                readOnly = false,
                                ariaLabel,
                                onChange,
                                className
                            }: ColorSliderProps) => {
    const trackRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);

    const bounds = channelBoundsMap[channel];
    const resolvedMin = min ?? bounds.min;
    const resolvedMax = max ?? bounds.max;
    const span = resolvedMax - resolvedMin;
    const clampedValue = clampNumber(value, resolvedMin, resolvedMax);
    const percent = span > 0 ? ((clampedValue - resolvedMin) / span) * 100 : 0;

    const snapToStep = (raw: number): number => {
        const safeStep = step > 0 ? step : 1;
        const snapped = Math.round((raw - resolvedMin) / safeStep) * safeStep + resolvedMin;
        return clampNumber(Math.round(snapped * 1000) / 1000, resolvedMin, resolvedMax);
    };

    const updateFromClientX = (clientX: number) => {
        const el = trackRef.current;
        if (!el || disabled || readOnly || span <= 0) {
            return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0) {
            return;
        }
        const ratio = clampNumber((clientX - rect.left) / rect.width, 0, 1);
        onChange?.(snapToStep(resolvedMin + ratio * span));
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (disabled || readOnly) {
            return;
        }
        event.preventDefault();
        draggingRef.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus();
        updateFromClientX(event.clientX);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current || disabled || readOnly) {
            return;
        }
        updateFromClientX(event.clientX);
    };

    const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current) {
            return;
        }
        draggingRef.current = false;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (disabled || readOnly) {
            return;
        }
        const delta = (event.shiftKey ? 10 : 1) * (step > 0 ? step : 1);
        let next: number | null = null;

        if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            next = snapToStep(clampedValue - delta);
        } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            next = snapToStep(clampedValue + delta);
        } else if (event.key === "Home") {
            next = resolvedMin;
        } else if (event.key === "End") {
            next = resolvedMax;
        }

        if (next !== null) {
            event.preventDefault();
            onChange?.(next);
        }
    };

    const resolvedTrackBg =
        trackBackground ?? (channel === "hue" ? hueRainbowGradient : undefined);
    const resolvedThumbBg =
        thumbColor ??
        (channel === "hue" ? `hsl(${clampedValue}, 100%, 50%)` : "var(--comp-surface-text)");

    const hasHeader =
        (label !== undefined && label !== "") ||
        (valueText !== undefined && valueText !== "");

    return (
        <div
            className={clsx(
                styles.wrapper,
                disabled && styles.disabled,
                readOnly && !disabled && styles.readOnly,
                className
            )}
        >
            {hasHeader && (
                <div className={styles.header}>
          <span className={clsx("font-small-uppercase", styles.label)}>
            {label}
          </span>
                    {valueText !== undefined && (
                        <span className={clsx("font-small", styles.valueText)}>
              {valueText}
            </span>
                    )}
                </div>
            )}

            <div
                ref={trackRef}
                role="slider"
                tabIndex={disabled ? -1 : 0}
                aria-label={ariaLabel ?? label ?? channel}
                aria-valuemin={resolvedMin}
                aria-valuemax={resolvedMax}
                aria-valuenow={clampedValue}
                aria-valuetext={valueText}
                aria-disabled={disabled || undefined}
                aria-readonly={readOnly || undefined}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
                className={clsx(
                    styles.track,
                    channel === "alpha" && styles.checkerboard
                )}
            >
                <div
                    className={styles.trackFill}
                    style={{background: resolvedTrackBg}}
                />
                <span
                    aria-hidden="true"
                    style={{
                        left: `${percent}%`,
                        backgroundColor: resolvedThumbBg
                    }}
                    className={styles.thumb}
                />
            </div>
        </div>
    );
};
