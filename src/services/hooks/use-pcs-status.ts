import { useQuery, useQueryClient } from "@tanstack/react-query";

import { pcsStatusService } from "../api";

import type { AppError, pcsDeviceResponse, pcsStatusParams, pcStatusSearchParams } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";

export function usePcsStatusDeviceQuery(enabled: boolean) {
  const query = useQuery<pcsDeviceResponse>({
    queryKey: QUERY_KEYS.PCS_STATUS.GET_LIST_DEVICE(),
    queryFn: () => pcsStatusService.getPcsStatusList(),
    refetchOnMount: "always",
    staleTime: 0,
    enabled: enabled,
  });

  return {
    data: query?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function usePcsStatusSearchQuery(params: pcStatusSearchParams, enabled: boolean) {
  const queryClient = useQueryClient();
  const invalidateDeviceList = () => {
    return queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.PCS_STATUS.GET_LIST_DEVICE(),
    });
  };
  const query = useQuery({
    queryKey: QUERY_KEYS.PCS_STATUS.GET_STATUS_SEARCH(params),
    queryFn: async () => {
      try {
        invalidateDeviceList();
        return await pcsStatusService.getPcsStatusSearch(params);
      } catch (error) {
        invalidateDeviceList();
        handleError(error as AppError, true);
        throw error;
      }
    },
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function usePcsStatusQuery(
  params: pcsStatusParams,
  enabled: boolean,
  refetchInterval = 5000,
) {
  const query = useQuery({
    queryKey: QUERY_KEYS.PCS_STATUS.GET_STATUS(params),
    queryFn: () => pcsStatusService.getPcsStatus(params),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
    refetchInterval: enabled ? refetchInterval : false,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
