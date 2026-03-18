import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { pointControlDetailService } from "../api/point-control-detail.service";

import type { ApiResponse, AppError } from "@/types";
import type { i18n } from "i18next";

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
  i18n: i18n,
) {
  const query = useQuery({
    queryKey: [
      ...QUERY_KEYS.POINT_CONTROL.GET_MONITORING(
        controlPointIdBase,
        surveillanceType,
        periodGroupId,
      ),
      i18n?.language,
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
 * Includes delete setting, bulk delete, and confirm priority.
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
      queryKey: QUERY_KEYS.POINT_CONTROL.GET_SETTINGS(pointId),
      exact: false,
    });
  };

  /**
   * Description: Delete a single control setting.
   */
  const deleteSettingMutation = useMutation({
    mutationFn: (settingId: string) => pointControlDetailService.deleteSetting(settingId),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateSettings();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error);
    },
  });

  /**
   * Description: Bulk delete multiple control settings.
   */
  const bulkDeleteMutation = useMutation({
    mutationFn: (settingIds: string[]) =>
      pointControlDetailService.bulkDeleteSettings({ settingIds }),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateSettings();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error);
    },
  });

  /**
   * Description: Confirm priority order of control settings.
   */
  const confirmPriorityMutation = useMutation({
    mutationFn: (settingIds: string[]) =>
      pointControlDetailService.confirmPriority({ pointId, settingIds }),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateSettings();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error);
    },
  });

  return {
    deleteSetting: deleteSettingMutation.mutateAsync,
    isDeletingSetting: deleteSettingMutation.isPending,

    bulkDeleteSettings: bulkDeleteMutation.mutateAsync,
    isBulkDeleting: bulkDeleteMutation.isPending,

    confirmPriority: confirmPriorityMutation.mutateAsync,
    isConfirmingPriority: confirmPriorityMutation.isPending,
  };
};
