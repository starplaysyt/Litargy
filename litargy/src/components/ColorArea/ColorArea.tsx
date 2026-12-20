import clsx from "clsx";
import {type KeyboardEvent, type PointerEvent, useRef} from "react";
import {clampNumber, hsvaToRgba} from "../../utils/colorCodec";
import styles from "./ColorArea.module.css";

/** Props for the 2D Saturation x Value ColorArea palette component. */
export type ColorAreaProps = {
    hue: number;
    saturation: number;
    value: number;
    disabled?: boolean;
    readOnly?: boolean;
    ariaLabel?: string;
    onChange?: (saturation: number, value: number) => void;
    className?: string;
};

/** Renders an interactive 2D saturation-brightness color plane for the current hue. */
export const ColorArea = ({
                              hue,
                              saturation,
                              value,
                              disabled = false,
                              readOnly = false,
                              ariaLabel = "Color saturation and brightness",
                              onChange,
                              className
                          }: ColorAreaProps) => {
    const planeRef = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);

    const clampedS = clampNumber(saturation, 0, 100);
    const clampedV = clampNumber(value, 0, 100);
    const clampedHue = ((hue % 360) + 360) % 360;

    const updateFromClientPoint = (clientX: number, clientY: number) => {
        const el = planeRef.current;
        if (!el || disabled || readOnly) {
            return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }
        const nextS = clampNumber(((clientX - rect.left) / rect.width) * 100, 0, 100);
        const nextV = clampNumber((1 - (clientY - rect.top) / rect.height) * 100, 0, 100);
        onChange?.(Math.round(nextS * 100) / 100, Math.round(nextV * 100) / 100);
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (disabled || readOnly) {
            return;
        }
        event.preventDefault();
        draggingRef.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus();
        updateFromClientPoint(event.clientX, event.clientY);
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!draggingRef.current || disabled || readOnly) {
            return;
        }
        updateFromClientPoint(event.clientX, event.clientY);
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
        const step = event.shiftKey ? 10 : 1;
        let nextS = clampedS;
        let nextV = clampedV;

        if (event.key === "ArrowLeft") {
            nextS = clampNumber(clampedS - step, 0, 100);
        } else if (event.key === "ArrowRight") {
            nextS = clampNumber(clampedS + step, 0, 100);
        } else if (event.key === "ArrowUp") {
            nextV = clampNumber(clampedV + step, 0, 100);
        } else if (event.key === "ArrowDown") {
            nextV = clampNumber(clampedV - step, 0, 100);
        } else {
            return;
        }

        event.preventDefault();
        onChange?.(nextS, nextV);
    };

    const solid = hsvaToRgba({h: clampedHue, s: clampedS, v: clampedV, a: 1});
    const thumbBg = `rgb(${solid.r}, ${solid.g}, ${solid.b})`;

    return (
        <div
            ref={planeRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={ariaLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(clampedS)}
            aria-valuetext={`Saturation ${Math.round(clampedS)}%, Brightness ${Math.round(clampedV)}%`}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            style={{backgroundColor: `hsl(${clampedHue}, 100%, 50%)`}}
            className={clsx(
                styles.area,
                disabled && styles.disabled,
                readOnly && !disabled && styles.readOnly,
                className
            )}
        >
            <div className={styles.saturationGradient}/>
            <div className={styles.valueGradient}/>
            <span
                aria-hidden="true"
                style={{
                    left: `${clampedS}%`,
                    top: `${100 - clampedV}%`,
                    backgroundColor: thumbBg
                }}
                className={styles.thumb}
            />
        </div>
    );
};
