import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { pointGroupService } from "../api";

import type { PointGroup, PointGroupPoint } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const usePointGroupQuery = (queryParamsPointGroup?: { isGetAi: boolean }) => {
  const listQuery = useQuery<PointGroup[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_LIST,
    queryFn: () => pointGroupService.getPointGroupList(queryParamsPointGroup?.isGetAi),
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
   * Invalidate point-group list cache để refetch data mới nhất
   */
  const invalidatePointGroupList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.POINT_GROUP.GET_LIST,
      exact: false,
    });
  };

  const deleteMutation = useMutation({
    mutationFn: (pointGroupId: string) => pointGroupService.deletePointGroup(pointGroupId),
    onSuccess: async () => {
      await invalidatePointGroupList();
    },
  });

  return {
    // Delete
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    isMutating: deleteMutation.isPending,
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
