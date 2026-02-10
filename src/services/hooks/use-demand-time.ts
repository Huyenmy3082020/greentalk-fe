import { type UseQueryOptions, useQuery } from "@tanstack/react-query";

import { demandService } from "../api/demand.service";

import type {
  ApiResponse,
  DemandQueryParams,
  DemandTimeResponse,
  OldCycleDemandQueryParams,
  OldCycleDemandResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const useDemandTimeQuery = (
  filter: DemandQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<DemandTimeResponse>>>,
) => {
  const query = useQuery<ApiResponse<DemandTimeResponse>>({
    queryKey: QUERY_KEYS.DEMAND_30_60.GET_DEMAND_INFO,
    queryFn: () => demandService.getDemandInfor(filter),
    staleTime: 5 * 60 * 1000,
    enabled: !!filter,
    retry: false,
    ...options,
  });

  return {
    data: query.data?.data,
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useOldCycleDemandQuery = (filter: OldCycleDemandQueryParams) => {
  const query = useQuery<ApiResponse<OldCycleDemandResponse>>({
    queryKey: QUERY_KEYS.DEMAND_30_60.GET_OLD_CYCLE_DEMAND,
    queryFn: () => demandService.getOldCycleDemand(filter),
    staleTime: 5 * 60 * 1000,
    enabled: !!filter,
    retry: false,
  });

  return {
    data: query.data?.data,
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
