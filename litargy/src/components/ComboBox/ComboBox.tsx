import { OptionComboBox, type OptionComboBoxProps } from "./OptionComboBox";
import { StringComboBox, type StringComboBoxProps } from "./StringComboBox";

/** Props for a string or identified-option ComboBox. */
export type ComboBoxProps = (StringComboBoxProps & { optionsMode?: "strings" }) | OptionComboBoxProps;
export type { StringComboBoxProps } from "./StringComboBox";
export type { ComboBoxOptionValue, OptionComboBoxProps } from "./OptionComboBox";

/** Renders a string or identified-option ComboBox. */
export const ComboBox = (props: ComboBoxProps) => props.optionsMode === "objects"
  ? <OptionComboBox {...props} />
  : <StringComboBox {...props} />;
