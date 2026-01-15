import { get, put, post } from "../axios";

import type {
  ApiResponse,
  ChangePasswordRequest,
  EmailPointConfig,
  FavoritePointConfig,
  FavoritePointConfigRequest,
  Profile,
  SimpleGraphPointConfig,
  SimpleGraphPointConfigRequest,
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
  async updateInformation(username: string, menuItemId: number): Promise<Profile> {
    const response = await put<Profile>(API_ENDPOINTS.ACCOUNT.UPDATE_INFORMATION, {
      username,
      menuItemId,
    });
    return response.data;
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
  async postEmailPointConfig(payload: EmailPointConfig): Promise<EmailPointConfig[]> {
    const response = await post<EmailPointConfig[]>(
      API_ENDPOINTS.ACCOUNT.POST_EMAIL_CONFIG,
      payload,
    );
    return response.data;
  },

  /**
   * Get favorite point config
   */
  async getFavoritePointConfig(demandType: string): Promise<FavoritePointConfig[]> {
    const response = await get<FavoritePointConfig[]>(
      API_ENDPOINTS.ACCOUNT.GET_FAVORITE_POINT_CONFIG,
      { demandType },
    );
    return response.data;
  },

  /**
   * Post favorite point config
   */
  async postFavoritePointConfig(
    payload: FavoritePointConfigRequest,
  ): Promise<FavoritePointConfig[]> {
    const response = await post<FavoritePointConfig[]>(
      API_ENDPOINTS.ACCOUNT.POST_FAVORITE_POINT_CONFIG,
      payload,
    );
    return response.data;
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
   * Post favorite point config
   */
  async postSimpleGraphPointConfig(
    payload: SimpleGraphPointConfigRequest,
  ): Promise<SimpleGraphPointConfig[]> {
    const response = await post<SimpleGraphPointConfig[]>(
      API_ENDPOINTS.ACCOUNT.POST_SIMPLE_GRAPH_POINT,
      payload,
    );
    return response.data;
  },
};
