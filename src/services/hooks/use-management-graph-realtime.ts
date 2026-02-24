import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { managementGraphService } from "../api";

import type { MGRealtimeGraphInfoQueryParams, MGRealtimeGraphInfoResponse } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

type UseManagementGraphRealtimeQueryProps = {
  queryParams: MGRealtimeGraphInfoQueryParams;
  options?: Omit<UseQueryOptions<MGRealtimeGraphInfoResponse>, "queryKey" | "queryFn">;
};

export const useManagementGraphRealtimeQuery = ({
  queryParams,
  options,
}: UseManagementGraphRealtimeQueryProps) => {
  const query = useQuery<MGRealtimeGraphInfoResponse>({
    queryKey: QUERY_KEYS.MANAGEMENT_GRAPH.GET_REALTIME_INFO(queryParams),
    queryFn: () => managementGraphService.getManagementGraphInfo(queryParams),
    enabled: queryParams.pointIds.length > 0 || !!queryParams.groupId,
    staleTime: 0,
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
