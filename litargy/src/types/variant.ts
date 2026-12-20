/** Supported color variant names for Litargy components, including inheritance and custom variant classes. */
export type Variant =
    | "primary"
    | "secondary"
    | "danger"
    | "warning"
    | "info"
    | "success"
    | "inherit"
    | (string & {});
