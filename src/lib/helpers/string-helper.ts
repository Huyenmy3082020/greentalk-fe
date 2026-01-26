/**
 * Safe value conversion utilities for ASelect
 * Handles string, number, and other types safely without converting undefined to "undefined"
 */

/**
 * Convert any value to string safely for Select component
 * undefined/null -> "" (empty string for Select)
 * number -> string
 * string -> string
 */
export function valueToString<T extends string | number | undefined | null>(value: T): string {
  if (value === undefined || value === null || value === "") {
    return "";
  }
  return String(value);
}

/**
 * Convert string back to original type
 * "" -> undefined (safe for undefined check)
 * "123" with valueType: "number" -> 123
 * "abc" with valueType: "string" -> "abc"
 */
export function stringToValue<T extends string | number>(
  stringValue: string,
  valueType: "string" | "number",
): T | undefined {
  if (!stringValue) {
    return undefined;
  }

  if (valueType === "number") {
    const num = Number(stringValue);
    return (isNaN(num) ? undefined : num) as T | undefined;
  }

  return stringValue as T | undefined;
}

/**
 * Detect value type from initial value
 * Useful for auto-detecting if you're working with numbers or strings
 */
export function detectValueType(value: string | number | undefined | null): "string" | "number" {
  if (typeof value === "number") {
    return "number";
  }
  return "string";
}
