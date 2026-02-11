import { type UseQueryOptions, useQuery } from "@tanstack/react-query";

import { demandService } from "../api/demand.service";

import type {
  ApiResponse,
  DemandQueryParams,
  DemandTimeResponse,
  OldCycleDemandQueryParams,
  OldCycleDemandResponse,
} from "@/types";

import { formatDateTime } from "@/lib/helpers";

export const useDemandTimeQuery = (
  filter: DemandQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<DemandTimeResponse>>>,
) => {
  const delayTime = 60 * 1000; // 60 seconds

  const query = useQuery<ApiResponse<DemandTimeResponse>>({
    queryKey: [
      "demand-30-60",
      "demand-info",
      filter.demandType,
      filter.pointIds,
      filter.datetime,
      filter.typeGraph,
    ],
    queryFn: () => {
      const resolvedFilter = {
        ...filter,
        datetime: filter.datetime || formatDateTime(new Date().toISOString(), "DISPLAY_WITH_TIME"),
      };
      return demandService.getDemandInfor(resolvedFilter);
    },
    staleTime: delayTime,
    gcTime: 0,
    refetchOnMount: "always",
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

export const useOldCycleDemandQuery = (
  filter: OldCycleDemandQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<OldCycleDemandResponse>>>,
) => {
  const query = useQuery<ApiResponse<OldCycleDemandResponse>>({
    queryKey: [
      "demand-30-60",
      "old-cycle-demand",
      filter.demandType,
      filter.pointIds,
      filter.typeGraph,
    ],
    queryFn: () => demandService.getOldCycleDemand(filter),
    staleTime: 5 * 60 * 1000,
    gcTime: 0,
    refetchOnMount: "always",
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
