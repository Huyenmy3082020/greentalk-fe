import { get, put } from "../axios";

import type { ApiResponse, Profile } from "@/types";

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
  async updatePassword(password: string): Promise<ApiResponse<null>> {
    const response = await put<ApiResponse<null>>(API_ENDPOINTS.ACCOUNT.UPDATE_PASSWORD, {
      password,
    });
    return response.data;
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
