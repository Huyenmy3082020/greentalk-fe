import type { ASelectOption, ASelectProps } from "@/components/atoms/a-select/a-select.types";
import type { UseQueryOptions } from "@tanstack/react-query";

// Re-export ASelectOption for convenience
export type { ASelectOption };

/**
 * Props for MSelectAsync component
 * Extends ASelectProps but replaces static options with query-based loading
 */
export interface MSelectAsyncProps<T extends object = object> extends Omit<
  ASelectProps<T>,
  "options"
> {
  /** Auto-select first option when no value/defaultValue is provided */
  autoSelectFirstOption?: boolean;
}

/**
 * Props for MSelectAsync with TanStack Query integration
 *
 * @template T - Extra fields on the option (extends ASelectOption<T>)
 * @template TQueryData - The raw data type returned from API
 */
export interface MSelectAsyncWithQueryProps<
  T extends object = object,
  TQueryData = unknown,
> extends MSelectAsyncProps<T> {
  /**
   * TanStack Query options for fetching data
   *
   * @example
   * // Case 1: API returns array directly
   * queryOptions={{
   *   queryKey: ['users'],
   *   queryFn: () => fetch('/api/users').then(r => r.json()),
   * }}
   *
   * @example
   * // Case 2: API returns { data: [] }
   * queryOptions={{
   *   queryKey: ['users'],
   *   queryFn: () => fetch('/api/users').then(r => r.json()),
   *   select: (response) => response.data,
   * }}
   *
   * @example
   * // Case 3: API returns { content: [] } (Spring Boot pagination)
   * queryOptions={{
   *   queryKey: ['users'],
   *   queryFn: () => fetch('/api/users').then(r => r.json()),
   *   select: (response) => response.content,
   * }}
   */
  queryOptions: Omit<
    UseQueryOptions<TQueryData, Error, ASelectOption<T>[], unknown[]>,
    "select"
  > & {
    select?: (data: TQueryData) => ASelectOption<T>[];
  };
}

export interface DataWrapperResponse<T> {
  data: T[];
}

export interface ContentWrapperResponse<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
}

export interface ItemsWrapperResponse<T> {
  items: T[];
  total?: number;
}

export interface ResultsWrapperResponse<T> {
  results: T[];
  count?: number;
}
