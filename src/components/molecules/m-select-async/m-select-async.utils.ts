/**
 * Safely extracts an array from various API response structures.
 * Handles common patterns like: [], { data: [] }, { content: [] }, { items: [] }, { results: [] }
 *
 * @template T - The expected item type in the array
 * @param data - The raw API response data
 * @returns An array of type T[]
 *
 * @example
 * // Direct array
 * safeArrayAccess([{ id: 1 }]) // => [{ id: 1 }]
 *
 * @example
 * // Wrapped in data
 * safeArrayAccess({ data: [{ id: 1 }] }) // => [{ id: 1 }]
 *
 * @example
 * // Spring Boot pagination (content)
 * safeArrayAccess({ content: [{ id: 1 }], totalElements: 100 }) // => [{ id: 1 }]
 */
export function safeArrayAccess<T>(data: unknown): T[] {
  // Handle null/undefined
  if (data === null || data === undefined) {
    return [];
  }

  // Handle direct array
  if (Array.isArray(data)) {
    return data as T[];
  }

  // Handle object wrappers
  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;

    // Check common wrapper properties in order of likelihood
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.content)) return obj.content as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
    if (Array.isArray(obj.results)) return obj.results as T[];
    if (Array.isArray(obj.records)) return obj.records as T[];
    if (Array.isArray(obj.list)) return obj.list as T[];

    // If single object with value/label, wrap in array
    if ("value" in obj && "label" in obj) {
      return [obj as T];
    }
  }

  // Fallback to empty array
  console.warn("[MSelectAsync] Could not extract array from data:", data);
  return [];
}

/**
 * Creates a select function for specific API response structures
 */
export const createSelectFn = {
  /** For APIs returning array directly */
  direct:
    <T>() =>
    (data: T[]): T[] =>
      data,

  /** For APIs returning { data: T[] } */
  data:
    <T>() =>
    (response: { data: T[] }): T[] =>
      response.data ?? [],

  /** For Spring Boot pagination { content: T[] } */
  content:
    <T>() =>
    (response: { content: T[] }): T[] =>
      response.content ?? [],

  /** For APIs returning { items: T[] } */
  items:
    <T>() =>
    (response: { items: T[] }): T[] =>
      response.items ?? [],

  /** For APIs returning { results: T[] } */
  results:
    <T>() =>
    (response: { results: T[] }): T[] =>
      response.results ?? [],
};
