import { del, get } from "../axios";

import type { User } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const userService = {
  /**
   * user get list
   */
  async getListUser(): Promise<User[]> {
    const response = await get<User[]>(API_ENDPOINTS.USER.GET_LIST);
    return response.data;
  },
  /**
   * user delete
   */
  async deleteUser(userId: string): Promise<void> {
    const response = await del<void>(API_ENDPOINTS.USER.DELETE(userId));
    return response.data;
  },
};
