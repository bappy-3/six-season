/** Small, dependency-free validators. Each returns an error message or undefined. */
export type Validator = (value: string) => string | undefined;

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
  (value) =>
    value.trim() ? validator(value) : undefined;

/** Runs validators in order and returns the first message. */
export const all =
  (...validators: Validator[]): Validator =>
  (value) => {
    for (const validator of validators) {
      const message = validator(value);
      if (message) return message;
    }
    return undefined;
  };

export function toNumber(value: string): number {
  return Number(value.replace(/,/g, "").trim());
}
