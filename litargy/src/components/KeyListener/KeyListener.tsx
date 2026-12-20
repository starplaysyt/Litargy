import clsx from "clsx";
import {useEffect, useState} from "react";
import type {Variant} from "../../types/variant";
import {formatKeyEvent} from "./formatKeyEvent";
import inputStyles from "../Input/inputBase.module.css";
import styles from "./KeyListener.module.css";

/** Props for a controlled shortcut recording field. */
export type KeyListenerProps = {
    value?: string;
    onChange?: (shortcut: string) => void;
    disabled?: boolean;
    placeholder?: string;
    variant?: Variant;
    className?: string;
};

/** Captures a single physical key and its modifiers as a shortcut. */
export const KeyListener = ({
                                value = "",
                                onChange,
                                disabled = false,
                                placeholder = "Click to record a shortcut",
                                variant = "inherit",
                                className
                            }: KeyListenerProps) => {
    const [listening, setListening] = useState(false);
    useEffect(() => {
        if (disabled) setListening(false);
    }, [disabled]);

    return <input
        type="text"
        readOnly
        disabled={disabled}
        value={listening ? "Press a shortcut..." : value}
        placeholder={placeholder}
        className={clsx(inputStyles.input, styles.input, "input-control", variant !== "inherit" && `variant-${variant}`, className)}
        onClick={() => setListening(true)}
        onBlur={() => setListening(false)}
        onKeyDown={(event) => {
            if (!listening) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    setListening(true);
                }
                return;
            }
            event.stopPropagation();
            if (event.key === "Tab") {
                setListening(false);
                return;
            }
            event.preventDefault();
            if (event.key === "Escape") {
                setListening(false);
                return;
            }
            if (event.repeat) return;
            const shortcut = formatKeyEvent(event.nativeEvent);
            if (shortcut) {
                setListening(false);
                onChange?.(shortcut);
            }
        }}
    />;
};
