import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { officialDemandService } from "../api";

import type {
  ApiResponse,
  ODActualData,
  ODActualRequestBody,
  ODAnticipationData,
  ODBaseData,
  ODPathParams,
  ODPowerData,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface UseODBaseQueryProps {
  currentTime?: number;
  pathParams: ODPathParams;
  options: Omit<UseQueryOptions<ODBaseData>, "queryKey" | "queryFn">;
}

export const useODBaseQuery = ({ currentTime, pathParams, options }: UseODBaseQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODBaseData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_BASE(pathParams, currentTime),
    queryFn: () => officialDemandService.getODBase(pathParams),
    placeholderData: keepPreviousData,
    staleTime: 0,
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};

interface UseODAnticipationQueryProps {
  currentTime?: number;
  pathParams: ODPathParams;
  options?: Omit<UseQueryOptions<ODAnticipationData>, "queryKey" | "queryFn">;
}

export const useODAnticipationQuery = ({
  currentTime,
  pathParams,
  options,
}: UseODAnticipationQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODAnticipationData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_ANTICIPATION(pathParams, currentTime),
    queryFn: () => officialDemandService.getODAnticipation(pathParams),
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};

interface UseODPowerQueryProps {
  currentTime?: number;
  pathParams: ODPathParams;
  options?: Omit<UseQueryOptions<ApiResponse<ODPowerData>>, "queryKey" | "queryFn">;
}
export const useODPowerQuery = ({ pathParams, options, currentTime }: UseODPowerQueryProps) => {
  const { data, isLoading, isFetching, refetch } = useQuery<ApiResponse<ODPowerData>>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_POWER(pathParams, currentTime),
    queryFn: () => officialDemandService.getODPower(pathParams),
    ...options,
  });
  return {
    data: data,
    isLoading,
    isFetching,
    onRefetch: refetch,
  };
};

export const useODActualQuery = (
  pathParams: ODPathParams,
  requestBody: ODActualRequestBody,
  options?: Omit<UseQueryOptions<ODActualData>, "queryKey" | "queryFn">,
  currentTime?: number,
) => {
  const { data, isLoading, refetch } = useQuery<ODActualData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_ACTUAL(pathParams, requestBody, currentTime),
    queryFn: () => officialDemandService.getODActual(pathParams, requestBody),
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};
