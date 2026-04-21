import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { pointGroupService } from "../api";

import type {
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

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const usePointGroupQuery = (queryParamsPointGroup?: { isGetAi: boolean }) => {
  const listQuery = useQuery<PointGroup[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_LIST,
    queryFn: () => pointGroupService.getPointGroupList(queryParamsPointGroup?.isGetAi),
    staleTime: 0,
    refetchOnMount: "always",
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

export const usePointGroupMutations = () => {
  const queryClient = useQueryClient();

  /**
   * Invalidate point-group related caches to refetch latest data
   */
  const invalidatePointGroupList = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.POINT_GROUP.GET_LIST,
        exact: false,
      }),
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.POINT_GROUP.SEARCH(),
        exact: false,
      }),
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.POINT_GROUP.GET_MAIN_GROUPS(),
        exact: false,
      }),
    ]);
  };

  const deleteMutation = useMutation({
    mutationFn: (pointGroupId: string) => pointGroupService.deletePointGroup(pointGroupId),
    onSuccess: async () => {
      await invalidatePointGroupList();
      notification.success();
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: PointGroupRegistrationRequest) =>
      pointGroupService.createPointGroup(payload),
    onSuccess: async (data) => {
      await invalidatePointGroupList();
      notification.success(data?.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: PointGroupRegistrationRequest) =>
      pointGroupService.updatePointGroup(payload),
    onSuccess: async (data) => {
      await invalidatePointGroupList();
      notification.success(data?.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const registerPointsMutation = useMutation({
    mutationFn: (payload: PointListRegisterRequest) => pointGroupService.registerPoints(payload),
    onSuccess: async (data) => {
      await invalidatePointGroupList();
      notification.success(data?.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: (groupId: number) => pointGroupService.deleteGroup(groupId),
    onSuccess: async (data) => {
      await invalidatePointGroupList();
      notification.success(data?.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    // Delete (legacy)
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    // Create
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    // Update
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    // Register Points
    registerPoints: registerPointsMutation.mutateAsync,
    isRegistering: registerPointsMutation.isPending,
    registerError: registerPointsMutation.error,

    // Delete Group (new API)
    deleteGroup: deleteGroupMutation.mutateAsync,
    isDeletingGroup: deleteGroupMutation.isPending,
    deleteGroupError: deleteGroupMutation.error,

    isMutating:
      deleteMutation.isPending ||
      createMutation.isPending ||
      updateMutation.isPending ||
      registerPointsMutation.isPending ||
      deleteGroupMutation.isPending,
  };
};

export const usePointGroupPointsQuery = () => {
  const listQuery = useQuery<PointGroupPoint[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_POINTS,
    queryFn: () => pointGroupService.getPointGroupPoints(),
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

/**
 * Hook to search point groups with optional filters
 * @param params - Optional search params (groupId, groupName)
 */
export const usePointGroupSearchQuery = (params?: PointGroupSearchParams) => {
  const searchQuery = useQuery<{ content: PointGroupInfoResponse[] }>({
    queryKey: QUERY_KEYS.POINT_GROUP.SEARCH(params),
    queryFn: () => pointGroupService.searchPointGroups(params),
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: searchQuery.data?.content ?? [],
    isLoading: searchQuery.isLoading,
    isError: searchQuery.isError,
    error: searchQuery.error,
    refetch: searchQuery.refetch,
  };
};

/**
 * Hook to get upper groups list
 * @param params - Optional filter params (mainGroupId, groupId, create)
 */
export const usePointGroupUpperGroupsQuery = (
  params?: PointGroupUpperGroupsParams,
  enabled?: boolean,
) => {
  const upperGroupsQuery = useQuery<GroupMasterResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_UPPER_GROUPS(params),
    queryFn: () => pointGroupService.getUpperGroups(params),
    enabled: enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: upperGroupsQuery.data ?? [],
    isLoading: upperGroupsQuery.isLoading,
    isError: upperGroupsQuery.isError,
    error: upperGroupsQuery.error,
    refetch: upperGroupsQuery.refetch,
  };
};

/**
 * Hook to get point register list for a group
 * @param params - Required groupId plus optional pointName and dataTypeNumber
 * @param enabled - Whether to enable the query (default: true)
 */
export const usePointRegisterListQuery = (params: PointRegisterListParams, enabled = true) => {
  const registerListQuery = useQuery<{ content: GroupPointResponse[] }>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_POINT_REGISTER_LIST(params),
    queryFn: () => pointGroupService.getPointRegisterList(params),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: registerListQuery.data?.content,
    isLoading: registerListQuery.isLoading,
    isError: registerListQuery.isError,
    error: registerListQuery.error,
    refetch: registerListQuery.refetch,
  };
};

/**
 * Hook to get point list by group ID
 * @param groupId - The group ID to get points for
 * @param enabled - Whether to enable the query (default: true)
 */
export const usePointGroupPointListQuery = (groupId: number, enabled = true) => {
  const pointListQuery = useQuery<PointInfoResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_POINT_LIST(groupId),
    queryFn: () => pointGroupService.getPointList(groupId),
    enabled,
  });

  return {
    data: pointListQuery.data ?? [],
    isLoading: pointListQuery.isLoading,
    isError: pointListQuery.isError,
    error: pointListQuery.error,
    refetch: pointListQuery.refetch,
  };
};

/**
 * Hook to get main groups list
 * @param params - Optional filter params (create, groupId)
 */
export const usePointGroupMainGroupsQuery = (params?: PointGroupMainGroupsParams) => {
  const mainGroupsQuery = useQuery<GroupMasterResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_MAIN_GROUPS(params),
    queryFn: () => pointGroupService.getMainGroups(params),
  });

  return {
    data: mainGroupsQuery.data ?? [],
    isLoading: mainGroupsQuery.isLoading,
    isError: mainGroupsQuery.isError,
    error: mainGroupsQuery.error,
    refetch: mainGroupsQuery.refetch,
  };
};

/**
 * Hook to get sub group list by group ID
 * @param groupId - The group ID to get sub groups for
 * @param enabled - Whether to enable the query (default: true)
 */
export const usePointGroupSubGroupListQuery = (groupId: number, enabled = true) => {
  const subGroupListQuery = useQuery<GroupMasterResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_SUB_GROUP_LIST(groupId),
    queryFn: () => pointGroupService.getSubGroupList(groupId),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: subGroupListQuery.data ?? [],
    isLoading: subGroupListQuery.isLoading,
    isError: subGroupListQuery.isError,
    error: subGroupListQuery.error,
    refetch: subGroupListQuery.refetch,
  };
};
/**
 * Hook to get sub group list by group ID
 * @param groupId - The group ID to get sub groups for
 * @param enabled - Whether to enable the query (default: true)
 */
export const usePointGroupSubPointListQuery = (groupId: number, enabled = true) => {
  const subGroupListQuery = useQuery<PointInfoResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_SUB_POINT_LIST(groupId),
    queryFn: () => pointGroupService.getSubPointList(groupId),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: subGroupListQuery.data ?? [],
    isLoading: subGroupListQuery.isLoading,
    isError: subGroupListQuery.isError,
    error: subGroupListQuery.error,
    refetch: subGroupListQuery.refetch,
  };
};

/**
 * Hook to get data type list for point groups
 */
export const usePointGroupDataTypeListQuery = () => {
  const dataTypeListQuery = useQuery<PointGroupDataTypeResponse[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_DATA_TYPE_LIST,
    queryFn: () => pointGroupService.getDataTypeList(),
  });

  return {
    data: dataTypeListQuery.data ?? [],
    isLoading: dataTypeListQuery.isLoading,
    isError: dataTypeListQuery.isError,
    error: dataTypeListQuery.error,
    refetch: dataTypeListQuery.refetch,
  };
};

/**
 * Hook to get point group detail by group ID
 * @param groupId - The group ID to get detail for
 * @param enabled - Whether to enable the query (default: true)
 */
export const usePointGroupDetailQuery = (groupId: number, enabled = true) => {
  const detailQuery = useQuery<PointGroupRegistrationResponse>({
    queryKey: QUERY_KEYS.POINT_GROUP.DETAIL(groupId),
    queryFn: () => pointGroupService.getDetail(groupId),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};
