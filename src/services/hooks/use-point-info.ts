import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { PointInfoUpsertPayload } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { pointInfoService } from "@/services/api";

interface UpdatePointInfoVariables {
  pointInfoId: number;
  payload: PointInfoUpsertPayload;
}
export const usePointInfoQuery = () => {
  const listQuery = useQuery({
    queryKey: QUERY_KEYS.POINT_INFO.GET_LIST,
    queryFn: () => pointInfoService.getPointInfoList(),
    staleTime: 5 * 60 * 1000, // 5 phút
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

export const usePointInfoMutations = () => {
  const queryClient = useQueryClient();

  /**
   * Invalidate point-info list cache để refetch data mới nhất
   */
  const invalidatePointInfoList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.POINT_INFO.GET_LIST,
    });
  };

  // CREATE mutation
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
      // Xử lý parallel với error handling
      await Promise.allSettled(pointInfoIds.map((id) => pointInfoService.deletePointInfo(id)));
    },
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
  });

  return {
    // Create
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    // Update
    update: (pointInfoId: number, payload: PointInfoUpsertPayload) =>
      updateMutation.mutateAsync({ pointInfoId, payload }),
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    // Delete
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    // Delete many
    removeMany: deleteManyMutation.mutateAsync,
    isDeletingMany: deleteManyMutation.isPending,
    deleteManyError: deleteManyMutation.error,

    // Tổng hợp trạng thái
    isMutating:
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      deleteManyMutation.isPending,
  };
};
