import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  MenuList,
  RefreshTokenResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { post, get } from "@/services/axios";

export const authService = {
  /**
   * Login với email và password
   */
  async login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
    const response = await post<LoginResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response;
  },

  /**
   * Logout
   */
  async logout(): Promise<ApiResponse> {
    const response = await post(API_ENDPOINTS.AUTH.LOGOUT);
    return response;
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
   * Get information of current user
   */
  async getCurrentUser(): Promise<LoginResponse> {
    const response = await get<LoginResponse>(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },

  /**
   * Get menu list
   */
  async getMenu(): Promise<MenuList[]> {
    const response = await get<MenuList[]>(API_ENDPOINTS.AUTH.MENU);
    return response.data;
  },
};
