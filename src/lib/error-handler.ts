import axios, { type AxiosError } from "axios";
import { toast } from "sonner";

import { ROUTES, STORAGE_KEYS } from "./configs";
import { ERROR_CODES } from "./constants";

import { type AppError, CustomError, type ErrorCode } from "@/types/error.types";

/**
 * Convert Axios error to AppError
 */
export const handleAxiosError = (error: AxiosError): AppError => {
  if (!error.response) {
    // Network error
    if (error.code === "ECONNABORTED") {
      return {
        code: ERROR_CODES.TIMEOUT_ERROR as ErrorCode,
        message: "Request timeout. Please try again.",
        timestamp: new Date().toISOString(),
      };
    }

    return {
      code: ERROR_CODES.NETWORK_ERROR as ErrorCode,
      message: "Network error. Please check your connection.",
      timestamp: new Date().toISOString(),
    };
  }

  const { status, data } = error.response;

  // Handle different status codes
  switch (status) {
    case 401:
      return {
        code: ERROR_CODES.UNAUTHORIZED as ErrorCode,
        message: (data as { message?: string })?.message || "Unauthorized access",
        statusCode: 401,
        timestamp: new Date().toISOString(),
      };
    case 403:
      return {
        code: ERROR_CODES.FORBIDDEN as ErrorCode,
        message: (data as { message?: string })?.message || "Access forbidden",
        statusCode: 403,
        timestamp: new Date().toISOString(),
      };
    case 404:
      return {
        code: ERROR_CODES.NOT_FOUND as ErrorCode,
        message: (data as { message?: string })?.message || "Resource not found",
        statusCode: 404,
        timestamp: new Date().toISOString(),
      };
    case 400:
      return {
        code: ERROR_CODES.BAD_REQUEST as ErrorCode,
        message: (data as { message?: string })?.message || "Bad request",
        statusCode: 400,
        details: data,
        timestamp: new Date().toISOString(),
      };
    case 422:
      return {
        code: ERROR_CODES.VALIDATION_ERROR as ErrorCode,
        message: (data as { message?: string })?.message || "Validation error",
        statusCode: 422,
        details: data,
        timestamp: new Date().toISOString(),
      };
    case 500:
    case 502:
    case 503:
      return {
        code: ERROR_CODES.INTERNAL_SERVER_ERROR as ErrorCode,
        message: (data as { message?: string })?.message || "Server error. Please try again later.",
        statusCode: status,
        timestamp: new Date().toISOString(),
      };
    default:
      return {
        code: ERROR_CODES.UNKNOWN_ERROR as ErrorCode,
        message: (data as { message?: string })?.message || "An unexpected error occurred",
        statusCode: status,
        timestamp: new Date().toISOString(),
      };
  }
};

/**
 * Show error toast notification
 */
export const showErrorToast = (error: AppError | string): void => {
  const message = typeof error === "string" ? error : error.message;
  toast.error(message);
};

/**
 * Handle error and show appropriate notification
 */
export const handleError = (error: unknown, showToast = true): AppError => {
  let appError: AppError;

  if (axios.isAxiosError(error)) {
    appError = handleAxiosError(error);
  } else if (error instanceof CustomError) {
    appError = {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
      details: error.details,
      timestamp: new Date().toISOString(),
    };
  } else if (error instanceof Error) {
    appError = {
      code: ERROR_CODES.UNKNOWN_ERROR as ErrorCode,
      message: error.message || "An unexpected error occurred",
      timestamp: new Date().toISOString(),
    };
  } else {
    appError = {
      code: ERROR_CODES.UNKNOWN_ERROR as ErrorCode,
      message: "An unexpected error occurred",
      timestamp: new Date().toISOString(),
    };
  }

  if (showToast) {
    showErrorToast(appError);
  }

  // Log error for debugging (only in development)
  if (import.meta.env.DEV) {
    console.error("Error handled:", appError);
  }

  return appError;
};

/**
 * Handle auth errors and redirect to login
 */
export const handleAuthError = (error: AppError): void => {
  if (
    error.code === (ERROR_CODES.UNAUTHORIZED as ErrorCode) ||
    error.code === (ERROR_CODES.TOKEN_EXPIRED as ErrorCode)
  ) {
    localStorage.removeItem(STORAGE_KEYS.AUTH_STORAGE);
    window.location.href = ROUTES.AUTH.LOGIN;
  }
};
