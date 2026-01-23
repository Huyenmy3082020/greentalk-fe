import queryString from "query-string";

import { del, get } from "../axios";

import type { ApiResponse, UserDeleteRequest, UserFilter, UserResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const userService = {
  /**
   * user get list
   */
  async getListUser(filter: UserFilter): Promise<UserResponse> {
    const queryParams = filter ? queryString.stringify(filter) : "";
    const response = await get<UserResponse>(`${API_ENDPOINTS.USER.GET_LIST}?${queryParams}`);
    return response.data;
  },
  /**
   * user delete
   */
  async deleteUser(dto: UserDeleteRequest): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.USER.DELETE, { data: dto });
  },
};
