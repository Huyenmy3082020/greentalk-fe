import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { pointControlDetailService } from "../api/point-control-detail.service";

import type {
  ApiResponse,
  AppError,
  ControlDetailPoint,
  DeleteItemControlsMutationVariables,
  DeleteItemControlsResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

/**
 * Description: Hook to fetch control point detail information.
 * @param {string} pointId - The point ID to fetch details for.
 * @returns {object} - Query result with data, loading state, and refetch.
 */
export function useControlDetailQuery(pointId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_DETAIL(pointId),
    queryFn: () => pointControlDetailService.getDetail(pointId),
    enabled: !!pointId,
  });
  return {
    data: query.data,
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

/**
 * Description: Hook to fetch monitoring control information list.
 * @param {number} controlPointIdBase - The point ID to fetch monitoring data for.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export function useControlMonitoringQuery(
  controlPointIdBase: number,
  surveillanceType: number,
  periodGroupId: number,
) {
  const query = useQuery({
    queryKey: [
      ...QUERY_KEYS.POINT_CONTROL.GET_MONITORING(
        controlPointIdBase,
        surveillanceType,
        periodGroupId,
      ),
    ],
    queryFn: () =>
      pointControlDetailService.getMonitoring(controlPointIdBase, surveillanceType, periodGroupId),
    enabled: !!controlPointIdBase,
  });
  return {
    data: query.data ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

/**
 * Description: Hook to fetch control settings list.
 * @param {string} pointId - The point ID to fetch settings for.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export function useControlSettingsQuery(pointId: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_SETTINGS(pointId),
    queryFn: () => pointControlDetailService.getSettings(pointId),
    enabled: !!pointId,
  });
  return {
    data: query.data ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

/**
 * Description: Hook providing mutation functions for control detail actions.
 * Includes delete control settings and confirm priority.
 * @param {string} pointId - The point ID for cache invalidation.
 * @returns {object} - Mutation functions and their loading states.
 */
export const useControlDetailMutations = (pointId: string) => {
  const queryClient = useQueryClient();

  /**
   * Description: Invalidate settings cache after mutation.
   */
  const invalidateSettings = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.POINT_CONTROL.GET_DETAIL(pointId),
      exact: false,
    });
  };

  /**
   * Description: Delete item controls (single or bulk).
   */
  const deleteMutation = useMutation<
    ApiResponse<DeleteItemControlsResponse>,
    AppError,
    DeleteItemControlsMutationVariables
  >({
    mutationFn: (variables) =>
      pointControlDetailService.deleteItemControls({
        controlPointId: variables.controlPointId,
        periodGroupIds: variables.periodGroupIds,
      }),

    onSuccess: async (data, variables) => {
      const isDeletedAll = data.data?.deleteAll;

      if (!isDeletedAll) {
        await invalidateSettings();
      } else {
        queryClient.setQueryData<ControlDetailPoint>(
          QUERY_KEYS.POINT_CONTROL.GET_DETAIL(String(variables.controlPointId)),
          (oldData) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              controlDetailResponseList: [],
            };
          },
        );
      }

      notification.success(data.message);
    },

    onError: (error) => {
      handleError(error);
    },
  }); /**
   * Description: Confirm priority order of control settings.
   */
  const confirmPriorityMutation = useMutation({
    mutationFn: (dto: { controlPointId: number; periodGroupIds: number[] }) =>
      pointControlDetailService.confirmPriority(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateSettings();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error);
    },
  });

  return {
    deleteItemControls: deleteMutation.mutateAsync,
    isDeletingItemControls: deleteMutation.isPending,

    confirmPriority: confirmPriorityMutation.mutateAsync,
    isConfirmingPriority: confirmPriorityMutation.isPending,
  };
};
