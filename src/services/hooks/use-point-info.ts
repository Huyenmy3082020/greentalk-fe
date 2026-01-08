import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PointInfoUpsertPayload } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { pointInfoService } from "@/services/api";

interface UpdatePointInfoVariables {
  pointInfoId: number;
  payload: PointInfoUpsertPayload;
}

export const usePointInfo = () => {
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: QUERY_KEYS.POINT_INFO.GET_LIST,
    queryFn: () => pointInfoService.getPointInfoList(),
    staleTime: 5 * 60 * 1000, // 5m
    retry: false,
  });

  /**
   * Invalidate point-info list cache to refetch latest data.
   * @param _unused - No params.
   */
  const invalidatePointInfoList = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.POINT_INFO.GET_LIST });

  const createMutation = useMutation({
    mutationFn: (payload: PointInfoUpsertPayload) => pointInfoService.createPointInfo(payload),
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ pointInfoId, payload }: UpdatePointInfoVariables) =>
      pointInfoService.updatePointInfo(pointInfoId, payload),
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (pointInfoId: number) => pointInfoService.deletePointInfo(pointInfoId),
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
  });

  const deleteManyMutation = useMutation({
    mutationFn: async (pointInfoIds: number[]) => {
      await Promise.all(pointInfoIds.map((id) => pointInfoService.deletePointInfo(id)));
    },
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    refetch: listQuery.refetch,

    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,

    update: (pointInfoId: number, payload: PointInfoUpsertPayload) =>
      updateMutation.mutateAsync({ pointInfoId, payload }),
    isUpdating: updateMutation.isPending,

    remove: deleteMutation.mutateAsync,
    removeMany: deleteManyMutation.mutateAsync,
    isDeleting: deleteMutation.isPending || deleteManyMutation.isPending,
  };
};
