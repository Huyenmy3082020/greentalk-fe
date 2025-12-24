import type { ApiResponse, LoginRequest, LoginResponse, RefreshTokenResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { post, get } from "@/services/axios";

export const authService = {
  /**
   * Login với email và password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await post(API_ENDPOINTS.AUTH.LOGOUT);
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

  /**
   * Lấy thông tin user hiện tại
   */
  async getCurrentUser(): Promise<LoginResponse> {
    const response = await get<LoginResponse>(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },
};
