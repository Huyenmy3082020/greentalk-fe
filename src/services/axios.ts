import axios, {
  type AxiosRequestConfig,
  type AxiosRequestHeaders,
  type InternalAxiosRequestConfig,
  type AxiosError,
} from "axios";

import { authService } from "./api";

import type { ApiResponse } from "@/types";

import { API_ENDPOINTS, ENV, ROUTES } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import i18n from "@/lib/i18n";
import { router } from "@/providers/router";
import { useAuthStore } from "@/stores";
import { storeRegistry } from "@/stores/store-registry";

/** Extended config để track retry status */
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  /**
   * Skip 401 refresh-token handling for this request.
   * Used for refresh-token endpoint itself to avoid deadlock/loop.
   */
  _skipAuthRefresh?: boolean;
}

/** Queue item cho pending requests khi đang refresh token */
interface QueueItem {
  resolve: () => void;
  reject: (error: AxiosError) => void;
}

// ============================================
// Token Refresh Queue Management
// ============================================

/** FFlag to track token refresh status */
let isRefreshing = false;

/** Queue contains requests waiting for token refresh */
let failedQueue: QueueItem[] = [];

/**
 * Process the queue after the token refresh is completed
 * @param error - Error if refresh failed, null if successful
 */
const processQueue = (error: AxiosError | null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  // Clear queue after processing
  failedQueue = [];
};

/** Get current language to send with requests; fallback to i18n fallbackLng */
const getAcceptLanguage = () => i18n.resolvedLanguage ?? i18n.language ?? "ja";

axios.defaults.xsrfCookieName = "XSRF-TOKEN";
axios.defaults.xsrfHeaderName = "X-XSRF-TOKEN";
const axiosInstance = axios.create({
  baseURL: ENV.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
    "Accept-Language": getAcceptLanguage(),
  },
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    // Always send latest language for every request
    const headers = (config.headers ?? {}) as AxiosRequestHeaders;
    headers["Accept-Language"] = getAcceptLanguage();
    config.headers = headers;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  async (response) => {
    return response;
  },
  async (error) => {
    // Network error (timeout, connection refused, etc.)
    if (!error.response) {
      const appError = handleError(error, false);
      return Promise.reject(appError);
    }

    const originalRequest = error.config as CustomAxiosRequestConfig;
    const statusCode = error.response.status;

    const requestUrl = originalRequest?.url ?? "";
    const isRefreshEndpoint = requestUrl.includes(API_ENDPOINTS.AUTH.REFRESH);

    // If the refresh-token endpoint itself fails with 401, we cannot recover.
    if (statusCode === 401 && isRefreshEndpoint) {
      router.navigate(ROUTES.SESSION_TIMEOUT, { replace: true });
      return Promise.reject(error);
    }

    if (
      statusCode === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest._skipAuthRefresh
    ) {
      /**
       * If you are refreshing the token, queue this request again
       * When refresh is complete, all requests in the queue will be retried
       */

      if (isRefreshing) {
        // Mark as retried so if it still 401 after refresh we don't loop.
        originalRequest._retry = true;

        return new Promise<void>((resolve, reject) => {
          failedQueue.push({
            resolve: () => resolve(),
            reject: (err) => reject(err),
          });
        }).then(() => {
          // Retry request with original config
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call refresh token API (skip refresh handling to avoid deadlock/loop)
        await axiosInstance.post(API_ENDPOINTS.AUTH.REFRESH, {}, {
          withCredentials: true,
          _skipAuthRefresh: true,
        } as AxiosRequestConfig);

        // Refresh success - handle queue, then retry the original request
        processQueue(null);

        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed - reject all requests in queue
        processQueue(refreshError as AxiosError);
        router.navigate(ROUTES.SESSION_TIMEOUT, { replace: true });
        return Promise.reject(refreshError);
      } finally {
        // Reset refresh status
        isRefreshing = false;
      }
    }

    if (statusCode === 403) {
      /** Logout If logged in  */
      if (useAuthStore.getState().isAuthenticated) {
        router.navigate(ROUTES.AUTH.LOGIN, { replace: true });
        await authService.logout();
        storeRegistry.resetAll();
      }
      return Promise.reject(error);
    }

    if (statusCode >= 500) {
      /** Logout If logged in  */
      if (useAuthStore.getState().isAuthenticated) {
        router.navigate(ROUTES.SYSTEM_ERROR, {
          replace: true,
          state: {
            message: error.response?.data,
            error: error.response?.error,
          },
        });
        await authService.logout();
        storeRegistry.resetAll();
      }
      return Promise.reject(error);
    }
    return Promise.reject(error);
  },
);

// ============================================
// API Methods - Consistent Return Types
// ==========================================

/**
 * GET request
 *
 * @param url - API endpoint
 * @param params - Query parameters
 * @returns Promise với ApiResponse<T>
 *
 * @example
 * const { data } = await get<User[]>('/users', { page: 1 });
 */
export const get = async <T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.get<ApiResponse<T>>(url, { params });
  return response.data;
};

/**
 * POST request
 *
 * @param url - API endpoint
 * @param data - Request body
 * @param config - Additional axios config (headers, etc.)
 * @returns Promise với ApiResponse<T>
 *
 * @example
 * const { data } = await post<User>('/users', { name: 'John' });
 */
export const post = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.post<ApiResponse<T>>(url, data, config);
  return response.data;
};

/**
 * PUT request
 *
 * @param url - API endpoint
 * @param data - Request body
 * @param config - Additional axios config
 * @returns Promise với ApiResponse<T>
 *
 * @example
 * const { data } = await put<User>('/users/1', { name: 'Jane' });
 */
export const put = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.put<ApiResponse<T>>(url, data, config);
  return response.data;
};

/**
 * PATCH request
 *
 * @param url - API endpoint
 * @param data - Partial request body
 * @param config - Additional axios config
 * @returns Promise với ApiResponse<T>
 *
 * @example
 * const { data } = await patch<User>('/users/1', { name: 'Jane' });
 */
export const patch = async <T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.patch<ApiResponse<T>>(url, data, config);
  return response.data;
};

/**
 * DELETE request
 *
 * @param url - API endpoint
 * @param config - Additional axios config
 * @returns Promise với ApiResponse<T>
 *
 * @example
 * await del<void>('/users/1');
 */
export const del = async <T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
  const response = await axiosInstance.delete<ApiResponse<T>>(url, config);
  return response.data;
};

// Export instance cho advanced use cases
export default axiosInstance;
