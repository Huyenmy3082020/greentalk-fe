import { get, put, post } from "../axios";

import type { ApiResponse, ChangePasswordRequest, Profile } from "@/types";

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
    const response = await post<null>(API_ENDPOINTS.ACCOUNT.UPDATE_PASSWORD, payload);
    return response;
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
};
