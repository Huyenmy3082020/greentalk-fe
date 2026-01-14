import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  ApiResponse,
  PointInfoListRequest,
  PointInfoListResponse,
  PointInfoUpsertPayload,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { notification } from "@/lib/notification";
import { pointInfoService } from "@/services/api";

interface UpdatePointInfoVariables {
  pointInfoId: number;
  payload: PointInfoUpsertPayload;
}
export const usePointInfoQuery = (payload?: PointInfoListRequest) => {
  const listQuery = useQuery<PointInfoListResponse>({
    queryKey: QUERY_KEYS.POINT_INFO.GET_LIST(payload),
    queryFn: () => pointInfoService.getPointInfoList(payload),
    placeholderData: keepPreviousData,
  });

  return {
    lastUpdate: listQuery.data?.lastUpdate ?? new Date(),
    statistics: {
      pointLength: listQuery.data?.pointLength ?? 0,
      demandPointLength: listQuery.data?.demandPointLength ?? 0,
      devicePointLength: listQuery.data?.devicePointLength ?? 0,
      softPointLength: listQuery.data?.softPointLength ?? 0,
    },
    data: listQuery.data?.pointListDataResponseList ?? [],
    isLoading: listQuery.isLoading || listQuery.isFetching || listQuery.isPending,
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
      queryKey: QUERY_KEYS.POINT_INFO.GET_LIST(),
      exact: false,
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
    mutationFn: (pointInfoIds: string[]) => pointInfoService.deletePointInfo(pointInfoIds),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidatePointInfoList();
      notification.success(data.message);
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

    // Tổng hợp trạng thái
    isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
  };
};
