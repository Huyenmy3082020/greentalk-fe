/**
 * API response for single data
 * Used for screens with detail data, form, ...
 */
export type ApiResponse<T = unknown> = {
  status?: number;
  error?: string;
  invalidField?: string;
  timestamp?: string;
  message?: string;
  data: T;
};

/**
 * API response for list data with pagination metadata
 * Used for screens with table, list data, infinite scroll, ...
 */
export type ApiListData<T = unknown, O extends object = object> = {
  content: T[];
  // Pagination metadata
} & O;

export type ApiError = {
  status?: number;
  error?: string;
  invalidField?: string;
  timestamp?: string;
  message: string;
};
