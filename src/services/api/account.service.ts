import { get, put, post } from "../axios";

import type {
  ApiResponse,
  ChangePasswordRequest,
  EmailPointConfig,
  FavoritePointConfig,
  // FavoritePointConfigRequest,
  PointConfig,
  PointConfigRequest,
  Profile,
  SimpleGraphPointConfig,
  UpdateUserProfileRequest,
  // SimpleGraphPointConfigRequest,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const accountService = {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<Profile> {
    const response = await get<Profile>(API_ENDPOINTS.ACCOUNT.ME);
    return response.data;
  },

  /**
   * Update password
   */
  async updatePassword(payload: ChangePasswordRequest): Promise<ApiResponse<null>> {
    return post<null>(API_ENDPOINTS.ACCOUNT.UPDATE_PASSWORD, payload);
  },

  /**
   * Update information
   */
  async updateInformation(username: string, menuItemId: number): Promise<ApiResponse<Profile>> {
    return await put<Profile>(API_ENDPOINTS.ACCOUNT.UPDATE_INFORMATION, {
      username,
      menuItemId,
    });
  },

  /**
   * Get email point config
   */
  async getEmailPointConfig(): Promise<EmailPointConfig> {
    const response = await get<EmailPointConfig>(API_ENDPOINTS.ACCOUNT.GET_EMAIL_CONFIG);
    return response.data;
  },

  /**
   * Post email point config
   */
  async postEmailPointConfig(payload: EmailPointConfig): Promise<ApiResponse<EmailPointConfig[]>> {
    return await post<EmailPointConfig[]>(API_ENDPOINTS.ACCOUNT.POST_EMAIL_CONFIG, payload);
  },

  /**
   * Get favorite point config
   */
  async getFavoritePointConfig(demandType: number): Promise<FavoritePointConfig[]> {
    const response = await get<FavoritePointConfig[]>(
      API_ENDPOINTS.ACCOUNT.GET_FAVORITE_POINT_CONFIG,
      { demandType: String(demandType) },
    );
    return response.data;
  },

  async postPointConfig(payload: PointConfigRequest[]): Promise<ApiResponse<PointConfig[]>> {
    return await post<PointConfig[]>(API_ENDPOINTS.ACCOUNT.POST_POINT_CONFIG, payload);
  },

  /**
   * Get simple graph point config
   */
  async getSimpleGraphPointConfig(): Promise<SimpleGraphPointConfig[]> {
    const response = await get<SimpleGraphPointConfig[]>(
      API_ENDPOINTS.ACCOUNT.GET_SIMPLE_GRAPH_POINT,
    );
    return response.data;
  },
  /**
   * Get simple graph point config
   */
  async updateAccountSettings(payload: UpdateUserProfileRequest): Promise<ApiResponse<Profile>> {
    return await put<Profile>(API_ENDPOINTS.ACCOUNT.UPDATE_ACCOUNT_SETTINGS, payload);
  },
};
