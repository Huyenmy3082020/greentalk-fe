import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type MutateOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import type {
  ApiResponse,
  AppError,
  PointInfo,
  PointInfoListRequest,
  PointInfoListResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { pointInfoService } from "@/services/api";

export const usePointInfoListQuery = (payload?: PointInfoListRequest) => {
  const listQuery = useQuery<PointInfoListResponse>({
    queryKey: QUERY_KEYS.POINT_INFO.GET_LIST(payload),
    queryFn: () => pointInfoService.getPointInfoList(payload),
    placeholderData: keepPreviousData,
  });

  return {
    lastUpdate: listQuery.data?.lastUpdate,
    statistics: {
      pointLength: listQuery.data?.pointLength ?? 0,
      demandPointLength: listQuery.data?.demandPointLength ?? 0,
      devicePointLength: listQuery.data?.devicePointLength ?? 0,
      softPointLength: listQuery.data?.softPointLength ?? 0,
    },
    data: listQuery.data?.content ?? [],
    isLoading: listQuery.isLoading || listQuery.isFetching || listQuery.isPending,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

interface PointInfoDetailQueryProps {
  pointInfoId: string;
  options?: Omit<UseQueryOptions<PointInfo>, "queryKey" | "queryFn" | "enabled">;
}
export const usePointInfoDetailQuery = ({ pointInfoId, options }: PointInfoDetailQueryProps) => {
  const detailQuery = useQuery<PointInfo>({
    queryKey: QUERY_KEYS.POINT_INFO.GET_DETAIL(pointInfoId),
    queryFn: () => pointInfoService.getPointInfoDetail(pointInfoId),
    enabled: !!pointInfoId && pointInfoId !== "",
    ...options,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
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
    mutationFn: (payload: PointInfo) => pointInfoService.createPointInfo(payload),
    onSuccess: async () => {
      await invalidatePointInfoList();
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: PointInfo) => pointInfoService.updatePointInfo(payload),
    onSuccess: async ({ data }) => {
      await invalidatePointInfoList();
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.POINT_INFO.GET_DETAIL(String(data?.pointId)),
      });
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (pointInfoIds: string[]) => pointInfoService.deletePointInfo(pointInfoIds),
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data?.message);
      await invalidatePointInfoList();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    // Create
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    // Update
    update: (
      payload: PointInfo,
      options?: Omit<MutateOptions<ApiResponse<PointInfo>, AppError, PointInfo>, "mutationFn">,
    ) => updateMutation.mutateAsync(payload, { ...options }),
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
