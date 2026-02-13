import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { managementHistoryService } from "../api";

import type { MGHistoryRequestBody, MGHistoryResponse } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

type UseManagementHistoryQueryProps = {
  requestBody: MGHistoryRequestBody;
  options?: Omit<UseQueryOptions<MGHistoryResponse>, "queryKey" | "queryFn">;
};

export const useManagementHistoryQuery = ({
  requestBody,
  options,
}: UseManagementHistoryQueryProps) => {
  const query = useQuery<MGHistoryResponse>({
    queryKey: QUERY_KEYS.MANAGEMENT_HISTORY.GET_HISTORY(requestBody),
    queryFn: () => managementHistoryService.getManagementHistory(requestBody),
    enabled: requestBody.keys.length > 0,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
