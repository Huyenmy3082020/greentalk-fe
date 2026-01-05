import { get } from "../axios";

import type { Profile } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const accountService = {
  /**
   * Get current user profile
   */
  async getProfile(): Promise<Profile> {
    const response = await get<Profile>(API_ENDPOINTS.ACCOUNT.ME);
    return response.data;
  },
};
