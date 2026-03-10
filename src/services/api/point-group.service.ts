import queryString from "query-string";

import { del, get, post, put } from "../axios";

import type {
  ApiResponse,
  GroupMasterResponse,
  GroupPointResponse,
  PointGroup,
  PointGroupDataTypeResponse,
  PointGroupInfoResponse,
  PointGroupMainGroupsParams,
  PointGroupPoint,
  PointGroupRegistrationRequest,
  PointGroupRegistrationResponse,
  PointGroupSearchParams,
  PointGroupUpperGroupsParams,
  PointInfoResponse,
  PointListRegisterRequest,
  PointRegisterListParams,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pointGroupService = {
  /**
   * Get point group list (legacy group-master)
   * @returns List of point groups
   */
  async getPointGroupList(isGetAi?: boolean): Promise<PointGroup[]> {
    const response = await get<PointGroup[]>(API_ENDPOINTS.POINT_GROUP.GET_LIST, { isGetAi });
    return response.data;
  },

  /**
   * Delete point group (legacy group-master)
   * @param pointGroupId - ID of the point group to delete
   */
  async deletePointGroup(pointGroupId: string): Promise<void> {
    const response = await del<void>(API_ENDPOINTS.POINT_GROUP.DELETE(pointGroupId));
    return response.data;
  },

  /**
   * Get point group points (legacy group-master)
   * @returns List of point group points
   */
  async getPointGroupPoints(): Promise<PointGroupPoint[]> {
    const response = await get<PointGroupPoint[]>(API_ENDPOINTS.POINT_GROUP.GET_POINTS);
    return response.data;
  },

  /**
   * Search point groups with optional filters
   * @param params - Optional search params (groupId, groupName)
   * @returns Paginated list of point group info
   */
  async searchPointGroups(
    params?: PointGroupSearchParams,
  ): Promise<{ content: PointGroupInfoResponse[] }> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<{ content: PointGroupInfoResponse[] }>(
      `${API_ENDPOINTS.POINT_GROUP.SEARCH}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Create a new point group
   * @param payload - Point group registration data
   * @returns Created point group response
   */
  async createPointGroup(
    payload: PointGroupRegistrationRequest,
  ): Promise<ApiResponse<PointGroupRegistrationResponse>> {
    return await post<PointGroupRegistrationResponse>(API_ENDPOINTS.POINT_GROUP.CREATE, payload);
  },

  /**
   * Update an existing point group
   * @param payload - Point group update data (must include groupId)
   * @returns Updated point group response
   */
  async updatePointGroup(
    payload: PointGroupRegistrationRequest,
  ): Promise<ApiResponse<PointGroupRegistrationResponse>> {
    return await put<PointGroupRegistrationResponse>(API_ENDPOINTS.POINT_GROUP.UPDATE, payload);
  },

  /**
   * Register points to a group
   * @param payload - Group ID and list of point IDs
   */
  async registerPoints(payload: PointListRegisterRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.POINT_GROUP.REGISTER, payload);
  },

  /**
   * Get upper groups list
   * @param params - Optional filter params (mainGroupId, groupId, create)
   * @returns List of group master items
   */
  async getUpperGroups(params?: PointGroupUpperGroupsParams): Promise<GroupMasterResponse[]> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<GroupMasterResponse[]>(
      `${API_ENDPOINTS.POINT_GROUP.GET_LIST_MAIN_GROUP}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Get point register list for a group
   * @param params - Required groupId plus optional pointName and dataTypeNumber
   * @returns Paginated list of group points
   */
  async getPointRegisterList(
    params: PointRegisterListParams,
  ): Promise<{ content: GroupPointResponse[] }> {
    const queryParams = queryString.stringify(params);
    const response = await get<{ content: GroupPointResponse[] }>(
      `${API_ENDPOINTS.POINT_GROUP.GET_GROUP_LIST}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Get point list by group ID
   * @param groupId - The group ID to get points for
   * @returns List of points in the group
   */
  async getPointList(groupId: number): Promise<PointInfoResponse[]> {
    const response = await get<PointInfoResponse[]>(
      `${API_ENDPOINTS.POINT_GROUP.GET_POINT_LIST}?groupId=${groupId}`,
    );
    return response.data;
  },

  /**
   * Get main groups list
   * @param params - Optional filter params (create, groupId)
   * @returns List of main group master items
   */
  async getMainGroups(params?: PointGroupMainGroupsParams): Promise<GroupMasterResponse[]> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<GroupMasterResponse[]>(
      `${API_ENDPOINTS.POINT_GROUP.GET_MAIN_GROUPS}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Get sub group list by group ID
   * @param groupId - The group ID to get sub groups for
   * @returns List of sub group master items
   */
  async getSubGroupList(groupId: number): Promise<GroupMasterResponse[]> {
    const response = await get<GroupMasterResponse[]>(
      `${API_ENDPOINTS.POINT_GROUP.GET_SUB_GROUP_LIST}?groupId=${groupId}`,
    );
    return response.data;
  },
  /**
   * Get sub group list by group ID
   * @param groupId - The group ID to get sub groups for
   * @returns List of sub group master items
   */
  async getSubPointList(groupId: number): Promise<PointInfoResponse[]> {
    const response = await get<PointInfoResponse[]>(
      `${API_ENDPOINTS.POINT_GROUP.GET_SUB_POINT_LIST}?groupId=${groupId}`,
    );
    return response.data;
  },

  /**
   * Get data type list for point groups
   * @returns List of data types
   */
  async getDataTypeList(): Promise<PointGroupDataTypeResponse[]> {
    const response = await get<PointGroupDataTypeResponse[]>(
      API_ENDPOINTS.POINT_GROUP.GET_DATA_TYPE_LIST,
    );
    return response.data;
  },

  /**
   * Get point group detail by group ID
   * @param groupId - The group ID to get detail for
   * @returns Point group registration response
   */
  async getDetail(groupId: number): Promise<PointGroupRegistrationResponse> {
    const response = await get<PointGroupRegistrationResponse>(
      API_ENDPOINTS.POINT_GROUP.DETAIL(groupId),
    );
    return response.data;
  },

  /**
   * Delete point group by group ID (new API)
   * @param groupId - The group ID to delete
   */
  async deleteGroup(groupId: number): Promise<ApiResponse<PointGroupInfoResponse>> {
    return await del<PointGroupInfoResponse>(API_ENDPOINTS.POINT_GROUP.DELETE_GROUP(groupId));
  },
};
