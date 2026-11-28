/**
 * Small, dependency-free validators. Each returns an error message or undefined.
 * The second argument holds the whole form, for rules that compare two fields.
 */
export type Validator = (value: string, values?: Record<string, string>) => string | undefined;

export const required =
  (message: string): Validator =>
  (value) =>
    value.trim() ? undefined : message;

export const minLength =
  (length: number, message: string): Validator =>
  (value) =>
    value.trim().length >= length ? undefined : message;

export const email: Validator = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? undefined : "Enter an email address like name@company.com.";

export const wholeNumber =
  (message: string, min = 1): Validator =>
  (value) => {
    const text = value.replace(/,/g, "").trim();
    return /^\d+$/.test(text) && Number(text) >= min ? undefined : message;
  };

export const positiveDecimal =
  (message: string): Validator =>
  (value) =>
    /^\d+(\.\d{1,2})?$/.test(value.trim()) && Number(value) > 0 ? undefined : message;

export const phone: Validator = (value) =>
  /^\+?[\d\s()-]{7,20}$/.test(value.trim())
    ? undefined
    : "Enter a phone number with country code, for example +880 1700 000000.";

/** Applies the validator only when something was entered. */
export const optional =
  (validator: Validator): Validator =>
  (value, values) =>
    value.trim() ? validator(value, values) : undefined;

/** Runs validators in order and returns the first message. */
export const all =
  (...validators: Validator[]): Validator =>
  (value, values) => {
    for (const validator of validators) {
      const message = validator(value, values);
      if (message) return message;
    }
    return undefined;
  };

/** The value must not be smaller than another field's number. */
export const notBelow =
  (field: string): Validator =>
  (value, values) =>
    toNumber(value) >= toNumber(values?.[field] ?? "0")
      ? undefined
      : "The upper figure cannot be below the lower one.";

export function toNumber(value: string): number {
  return Number(value.replace(/,/g, "").trim());
}
