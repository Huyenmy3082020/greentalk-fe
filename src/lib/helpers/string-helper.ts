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

function isCJK(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return (
    (code >= 0x4e00 && code <= 0x9fff) || // CJK Unified
    (code >= 0x3040 && code <= 0x309f) || // Hiragana
    (code >= 0x30a0 && code <= 0x30ff) || // Katakana
    (code >= 0xac00 && code <= 0xd7af) // Hangul
  );
}

export function getInitials(name?: string): string {
  if (!name) return "";
  const trimmed = name.trim();
  if (!trimmed) return "";

  const words = trimmed.split(/\s+/);

  // Single word → first 2 chars
  if (words.length === 1) {
    return trimmed.slice(0, 2);
  }

  const first = words[0];
  const last = words[words.length - 1];

  // CJK: lấy ký tự đầu của từ đầu + từ cuối, ghép lấy 2 ký tự đầu
  if (isCJK(first[0])) {
    return (first[0] + last[0]).slice(0, 2);
  }

  // Latin/Việt: chữ cái đầu của từ đầu + từ cuối
  return (first[0] + last[0]).toUpperCase();
}
