"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Validator } from "./validation";

type Values = Record<string, string>;
type Rules<T extends Values> = Partial<Record<keyof T, Validator>>;
type Errors<T extends Values> = Partial<Record<keyof T, string>>;

/**
 * Form state with validation on submit, then live re-validation of fields that have an error.
 * Inputs must carry a `name` matching their key so the first invalid one can be focused.
 * Returns the form state and, separately, the ref to attach to the form element.
 */
export function useForm<T extends Values>(initial: T, rules: Rules<T>) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<T>>({});
  const formRef = useRef<HTMLFormElement>(null);

  function set(key: keyof T & string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors({ ...errors, [key]: rules[key]?.(value, { ...values, [key]: value }) });
  }

  /** Validates the given fields (all ruled fields by default) and focuses the first problem. */
  function validate(keys: (keyof T & string)[] = Object.keys(rules)): boolean {
    const found: Errors<T> = {};
    for (const key of keys) {
      const message = rules[key]?.(values[key] ?? "", values);
      if (message) found[key] = message;
    }
    setErrors(found);
    const first = keys.find((key) => found[key]);
    if (!first) return true;
    formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return false;
  }

  function handleSubmit(onValid: (values: T) => void) {
    return (event: FormEvent) => {
      event.preventDefault();
      if (validate()) onValid(values);
    };
  }

  /** The error a field would show now, without displaying it. */
  function check(key: keyof T & string): string | undefined {
    return rules[key]?.(values[key] ?? "", values);
  }

  /** Props for a text input, select or textarea. */
  function bind(key: keyof T & string) {
    return {
      name: key,
      value: values[key] ?? "",
      onChange: (event: { target: { value: string } }) => set(key, event.target.value),
    };
  }

  function reset(next: T = initial) {
    setValues(next);
    setErrors({});
  }

  return [{ values, errors, set, bind, check, validate, handleSubmit, reset }, formRef] as const;
}
