export interface ApiResponse<T = unknown> {
  status?: number;
  error?: string;
  timestamp?: string;
  message?: string;
  data: T;
}

export interface ApiError {
  message: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
