import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { managementGraphService } from "../api";

import type { MGHistoryRequestBody, MGHistoryResponse } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const useManagementHistoryQuery = (
  currentTime: number,
  requestBody: MGHistoryRequestBody,
  options?: Omit<UseQueryOptions<MGHistoryResponse>, "queryKey" | "queryFn">,
) => {
  const query = useQuery<MGHistoryResponse>({
    queryKey: QUERY_KEYS.MANAGEMENT_GRAPH.GET_HISTORY(requestBody, currentTime),
    queryFn: () => managementGraphService.getManagementHistory(requestBody),
    enabled: requestBody.keys.length > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
