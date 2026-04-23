import axios, {
  type AxiosRequestConfig,
  type AxiosRequestHeaders,
  type InternalAxiosRequestConfig,
  AxiosError,
} from "axios";

import {
  handleForbidden,
  handleServerError,
  handleSessionExpired,
  isRedirecting,
} from "../lib/http-handler";

import type { ApiResponse } from "@/types";

import { API_ENDPOINTS, ENV } from "@/lib/configs";
import i18n from "@/lib/i18n";

// ============================================
// Types
// ============================================

/**
 * Extended config for internal interceptor use only.
 * Not exposed to callers.
 */
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
  _requestAbortController?: AbortController;
}

/**
 * Public request config — extends AxiosRequestConfig with project-specific fields.
 * Use this type in all HTTP helper methods and any caller code that needs
 * to pass custom options (e.g. _skipAuthRefresh).
 */
export interface RequestConfig extends AxiosRequestConfig {
  /**
   * Skip 401 refresh-token handling for this request.
   * Used internally for the refresh-token endpoint itself to avoid deadlock,
   * but can also be set by callers that manage their own auth retry logic.
   */
  _skipAuthRefresh?: boolean;
}

interface QueueItem {
  resolve: () => void;
  reject: (error: AxiosError) => void;
}

// ============================================
// Request Cancellation
// ============================================

const activeAbortControllers = new Set<AbortController>();

export const abortAllRequests = () => {
  activeAbortControllers.forEach((c) => c.abort());
  activeAbortControllers.clear();

  if (failedQueue.length > 0) {
    processQueue(new AxiosError("Request canceled", "ERR_CANCELED"));
  }

  isRefreshing = false;
};

const clearAbortController = (config?: CustomAxiosRequestConfig) => {
  const controller = config?._requestAbortController;
  if (!controller) return;
  activeAbortControllers.delete(controller);
  delete config._requestAbortController;
};

// ============================================
// Token Refresh Queue
// ============================================

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: AxiosError | null): void => {
  failedQueue.forEach((item) => (error ? item.reject(error) : item.resolve()));
  failedQueue = [];
};

// ============================================
// Helpers
// ============================================

export const isRequestAborted = (error: unknown): error is AxiosError =>
  axios.isAxiosError(error) && error.code === "ERR_CANCELED";

export const isRequestTimeout = (error: unknown): error is AxiosError =>
  axios.isAxiosError(error) && error.code === "ECONNABORTED";

const getAcceptLanguage = () => i18n.resolvedLanguage ?? i18n.language ?? "ja";

/**
 * Clone a request config for retry, stripping the old signal and
 * AbortController so the request interceptor creates fresh ones.
 */
const cloneConfigForRetry = (config: CustomAxiosRequestConfig): CustomAxiosRequestConfig => {
  const clone = { ...config };
  delete clone.signal;
  delete clone._requestAbortController;
  return clone;
};

// ============================================
// Axios Instance
// ============================================

axios.defaults.xsrfCookieName = "XSRF-TOKEN";
axios.defaults.xsrfHeaderName = "X-XSRF-TOKEN";

const axiosInstance = axios.create({
  baseURL: ENV.VITE_API_URL,
  // timeout: 30000,
  headers: {
    // Content-Type is intentionally NOT set globally.
    // axios sets it automatically per request type (JSON, FormData, etc.)
    // and the browser sets the correct boundary for multipart/form-data.
    "Accept-Language": getAcceptLanguage(),
  },
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  withCredentials: true,
});

// ============================================
// Request Interceptor
// ============================================

axiosInstance.interceptors.request.use(
  (config) => {
    // Block all requests if we're in the middle of a logout redirect,
    // except for the logout and login requests.
    if (
      isRedirecting &&
      config.url !== API_ENDPOINTS.AUTH.LOGOUT &&
      config.url !== API_ENDPOINTS.AUTH.LOGIN
    ) {
      return Promise.reject(new axios.Cancel("Request blocked during logout redirect"));
    }

    const headers = (config.headers ?? {}) as AxiosRequestHeaders;
    headers["Accept-Language"] = getAcceptLanguage();
    config.headers = headers;

    if (!config.signal) {
      const controller = new AbortController();
      config.signal = controller.signal;
      (config as CustomAxiosRequestConfig)._requestAbortController = controller;
      activeAbortControllers.add(controller);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// ============================================
// Response Interceptor
// ============================================

axiosInstance.interceptors.response.use(
  (response) => {
    clearAbortController(response.config as CustomAxiosRequestConfig);
    return response;
  },
  async (error) => {
    const originalRequest = error.config as CustomAxiosRequestConfig | undefined;
    clearAbortController(originalRequest);

    // If we're already redirecting (logging out), ignore any further errors
    if (isRedirecting) {
      return Promise.reject(error);
    }

    // Silently reject aborted requests (logout, navigation, HMR)
    if (isRequestAborted(error)) {
      return Promise.reject(error);
    }

    const statusCode = error.response?.status as number | undefined;
    // Exact match — avoids false positives from URLs that happen to contain the refresh path
    const isRefreshEndpoint = originalRequest?.url === API_ENDPOINTS.AUTH.REFRESH;

    // Any error on the refresh endpoint = session expired (covers 401, 500, network, etc.)
    // Must be checked before the generic 500 handler below.
    if (isRefreshEndpoint) {
      abortAllRequests();
      handleSessionExpired();
      return Promise.reject(error);
    }

    // 403 Forbidden — user has no access, logout and go to login
    if (statusCode === 403) {
      abortAllRequests();
      handleForbidden();
      return Promise.reject(error);
    }

    // >= 500 Server Error — unrecoverable, logout and go to system-error
    if (statusCode !== undefined && statusCode >= 500) {
      abortAllRequests();
      handleServerError({
        status: statusCode,
        message: error.response?.data?.message as string | undefined,
      });
      return Promise.reject(error);
    }

    // 401 on a regular endpoint — attempt a token refresh then retry
    if (
      statusCode === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest._skipAuthRefresh
    ) {
      if (isRefreshing) {
        // Another refresh is already in flight — queue this request
        originalRequest._retry = true;
        return new Promise<void>((resolve, reject) => {
          failedQueue.push({ resolve: () => resolve(), reject: (err) => reject(err) });
        }).then(() => axiosInstance(cloneConfigForRetry(originalRequest)));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axiosInstance.post<never, never, never>(API_ENDPOINTS.AUTH.REFRESH, undefined, {
          withCredentials: true,
          _skipAuthRefresh: true,
        } as RequestConfig);
        processQueue(null);
        return axiosInstance(cloneConfigForRetry(originalRequest));
      } catch (refreshError) {
        abortAllRequests();
        processQueue(refreshError as AxiosError);
        // Refresh failed for a non-401 reason (network, timeout, etc.)
        // The refresh endpoint's own 401 is already handled by the isRefreshEndpoint
        // check above, which runs inside this same interceptor for the nested request.
        handleSessionExpired();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // All other errors — propagate to the caller
    return Promise.reject(error);
  },
);

// ============================================
// HTTP Methods
// ============================================

export const get = async <T>(
  url: string,
  params?: Record<string, unknown>,
  config?: RequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.get<ApiResponse<T>>(url, { ...config, params });
  return response.data;
};

export const post = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: RequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.post<ApiResponse<T>>(url, data, config);
  return response.data;
};

export const put = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: RequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.put<ApiResponse<T>>(url, data, config);
  return response.data;
};

export const patch = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: RequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.patch<ApiResponse<T>>(url, data, config);
  return response.data;
};

export const del = async <T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.delete<ApiResponse<T>>(url, config);
  return response.data;
};

export default axiosInstance;
