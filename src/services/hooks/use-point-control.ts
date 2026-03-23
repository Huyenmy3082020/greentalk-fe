import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { pointControlService } from "../api";

import type {
  // ApiResponse,
  AppError,
  ControlGroup,
  ControlListPoint,
  ControlListPointQuery,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

/**
 * Description: Hook to fetch point control list info.
 * Falls back to mock data when API returns empty.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */

export function usePointControlListInfo(param?: ControlListPointQuery) {
  const query = useQuery<ControlListPoint[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST(param),
    queryFn: () => pointControlService.getPointControlListInfo(param),
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

/**
 * Description: Hook to fetch point control list info.
 * Falls back to mock data when API returns empty.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export const useGroupControlListInfo = () => {
  const query = useQuery<ControlGroup[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_GROUP_CONTROL_LIST,
    queryFn: () => pointControlService.getGroupControlListInfo(),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Hook providing mutation functions for control list actions.
 * Includes init priority for control settings.
 * @returns {object} - Mutation functions and their loading states.
 */
export const useControlListMutations = () => {
  const queryClient = useQueryClient();

  /**
   * Description: Invalidate settings cache after mutation.
   */
  const invalidateSettings = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST(),
      exact: false,
    });
  };

  /**
   * Description: Initialize priority settings.
   */
  const initPriority = useMutation({
    mutationFn: () => pointControlService.initPriority(),
    onSuccess: async (response) => {
      await invalidateSettings();
      notification.success(response.message);
    },
    onError: (error: AppError) => {
      handleError(error);
    },
  });

  return {
    initPriority: initPriority.mutateAsync,
    isInitPriority: initPriority.isPending,
  };
};
