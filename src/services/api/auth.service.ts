import type { ApiResponse, LoginRequest, LoginResponse, RefreshTokenResponse } from "@/types";
import type { AxiosRequestConfig } from "axios";

import { API_ENDPOINTS } from "@/lib/configs";
import { post } from "@/services/axios";

export const authService = {
  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    return post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
  },

  /**
   * Logout
   */
  async logout(): Promise<ApiResponse> {
    return post(API_ENDPOINTS.AUTH.LOGOUT, undefined, {
      _skipAuthRefresh: true,
    } as AxiosRequestConfig);
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<RefreshTokenResponse> {
    const response = await post<ApiResponse<RefreshTokenResponse>>(
      API_ENDPOINTS.AUTH.REFRESH,
      {},
      { withCredentials: true },
    );
    return response.data.data;
  },
};
