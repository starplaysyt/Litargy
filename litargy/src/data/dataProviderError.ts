/** Converts an unknown thrown value to an Error instance. */
export const toDataProviderError = (value: unknown): Error => value instanceof Error ? value : new Error(String(value));
