import queryString from "query-string";

import { del, get, put, post } from "../axios";

import type {
  ApiResponse,
  UserDeleteRequest,
  UserFilter,
  UserResponse,
  UserRequest,
  UserDetail,
  EmailPointConfig,
  Menus,
  UserGroup,
} from "@/types";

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
  /**
   * user update
   */
  async updateUser(dto: UserRequest, id: string): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.USER.UPDATE(id), { data: dto });
  },
  /**
   * user create
   */
  async createUser(dto: UserRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.USER.CREATE, { data: dto });
  },
  /**
   * user detail
   */
  async getUserById(id: string): Promise<UserDetail> {
    const response = await get<UserDetail>(API_ENDPOINTS.USER.GET_DETAIL(id));
    return response.data;
  },
  /**
   * Update email config for user
   */
  async updateEmailConfig(id: string, payload: EmailPointConfig): Promise<ApiResponse<void>> {
    return await put<void>(API_ENDPOINTS.ACCOUNT.UPDATE_EMAIL_CONFIG(id), { data: payload });
  },
  /**
   * Get email config detail for user
   */
  async getEmailConfigDetail(id: string): Promise<EmailPointConfig> {
    const response = await get<EmailPointConfig>(API_ENDPOINTS.ACCOUNT.GET_EMAIL_CONFIG_DETAIL(id));
    return response.data;
  },
  /**
   * Get menu items for user
   */
  async getMenuItems(userType: number): Promise<Menus> {
    const response = await get<Menus>(API_ENDPOINTS.USER.MENU, { userType });
    return response.data;
  },
  /**
   * Get all point groups for user
   */
  async getAllPointGroups(): Promise<UserGroup[]> {
    const response = await get<UserGroup[]>(API_ENDPOINTS.POINT_GROUP.GET_ALL_POINT_GROUPS);
    return response.data;
  },
};
