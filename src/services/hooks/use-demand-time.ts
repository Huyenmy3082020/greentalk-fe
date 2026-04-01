import { type UseQueryOptions, useQuery } from "@tanstack/react-query";

import { demandService } from "../api/demand.service";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { formatDateTime } from "@/lib/helpers";
import {
  type ApiResponse,
  type DemandQueryParams,
  type DemandTimeResponse,
  type OldCycleDemandQueryParams,
  type OldCycleDemandResponse,
  MenuId,
} from "@/types";

export const useDemandTimeQuery = (
  currentTime: number,
  filter: DemandQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<DemandTimeResponse>>>,
) => {
  const delayTime = 60 * 1000;

  const query = useQuery<ApiResponse<DemandTimeResponse>>({
    queryKey: QUERY_KEYS.DEMAND_30_60.GET_DEMAND_INFO(filter, currentTime),
    queryFn: () => {
      let fallbackDatetime = "";

      if (!filter.datetime) {
        const is60 = filter.demandType === MenuId.DEMAND_60;
        // const interval = is60 ? 60 : 30;
        // const shifted = new Date(Date.now() - interval * 60 * 1000);
        const shifted = new Date(Date.now());

        let roundedMinutes = "00";
        if (!is60) {
          roundedMinutes = shifted.getMinutes() < 30 ? "00" : "30";
        }

        const yyyy = shifted.getFullYear();
        const mm = String(shifted.getMonth() + 1).padStart(2, "0");
        const dd = String(shifted.getDate()).padStart(2, "0");
        const hh = String(shifted.getHours()).padStart(2, "0");

        fallbackDatetime = `${yyyy}/${mm}/${dd} ${hh}:${roundedMinutes}:00`;
      }

      const resolvedFilter = {
        ...filter,
        datetime:
          filter.datetime || filter.typeGraph === 1
            ? formatDateTime(
                fallbackDatetime || filter.datetime || new Date().toISOString(),
                "API_WITH_TIME",
              )
            : formatDateTime(new Date().toISOString(), "DISPLAY_WITH_TIME"),
      };

      return demandService.getDemandInfor(resolvedFilter);
    },
    staleTime: delayTime,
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
    error: query.error,
    refetch: query.refetch,
  };
};

export const useOldCycleDemandQuery = (
  currentTime: number,
  filter: OldCycleDemandQueryParams,
  options?: Partial<UseQueryOptions<ApiResponse<OldCycleDemandResponse>>>,
) => {
  const query = useQuery<ApiResponse<OldCycleDemandResponse>>({
    queryKey: QUERY_KEYS.DEMAND_30_60.GET_OLD_CYCLE_DEMAND(filter, currentTime),
    queryFn: () => demandService.getOldCycleDemand(filter),
    staleTime: 5 * 60 * 1000,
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
    error: query.error,
    refetch: query.refetch,
  };
};
