import { type UseQueryOptions, useQuery } from "@tanstack/react-query";

import { trendService } from "../api";

import type { ApiError, ApiResponse, TrendQueryParams, TrendResponse } from "@/types";
import type { AxiosError } from "axios";

import { QUERY_KEYS } from "@/lib/configs/query-keys";

/**
 * Reactive query hook for trend graph data.
 * Auto-refetches when query params (pointIds, groupId, toDate) change.
 * @param filter - Trend query parameters
 * @param options - Additional React Query options
 */
export const useTrendGraphQuery = (
  currentTime: number,
  filter: TrendQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<TrendResponse>, AxiosError<ApiError>>>,
) => {
  const query = useQuery<ApiResponse<TrendResponse>, AxiosError<ApiError>>({
    queryKey: QUERY_KEYS.TREND_GRAPH.GET_TREND_DATA(filter, currentTime),
    queryFn: () => trendService.getTrendData(filter),
    staleTime: 60 * 1000,
    gcTime: 0,
    refetchOnMount: false,
    enabled: !!filter,
    retry: false,
    ...options,
  });
  return {
    data: query.data?.data,
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query?.error,
    refetch: query.refetch,
    invalidField: query?.error?.response?.data?.invalidField,
  };
};
