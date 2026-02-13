import { keepPreviousData, useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { officialDemandService } from "../api";

import type {
  ODActualData,
  ODActualRequestBody,
  ODAnticipationData,
  ODBaseData,
  ODPathParams,
  ODPowerData,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface UseODBaseQueryProps {
  pathParams: ODPathParams;
  options: Omit<UseQueryOptions<ODBaseData>, "queryKey" | "queryFn">;
}

export const useODBaseQuery = ({ pathParams, options }: UseODBaseQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODBaseData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_BASE(pathParams),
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
  pathParams: ODPathParams;
  options?: Omit<UseQueryOptions<ODAnticipationData>, "queryKey" | "queryFn">;
}

export const useODAnticipationQuery = ({ pathParams, options }: UseODAnticipationQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODAnticipationData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_ANTICIPATION(pathParams),
    queryFn: () => officialDemandService.getODAnticipation(pathParams),
    placeholderData: keepPreviousData,
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};

interface UseODPowerQueryProps {
  pathParams: ODPathParams;
  options?: Omit<UseQueryOptions<ODPowerData>, "queryKey" | "queryFn">;
}
export const useODPowerQuery = ({ pathParams, options }: UseODPowerQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODPowerData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_POWER(pathParams),
    queryFn: () => officialDemandService.getODPower(pathParams),
    placeholderData: keepPreviousData,
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};

interface UseODActualQueryProps {
  pathParams: ODPathParams;
  requestBody: ODActualRequestBody;
  options?: Omit<UseQueryOptions<ODActualData>, "queryKey" | "queryFn">;
}

export const useODActualQuery = ({ pathParams, requestBody, options }: UseODActualQueryProps) => {
  const { data, isLoading, refetch } = useQuery<ODActualData>({
    queryKey: QUERY_KEYS.OFFICIAL_DEMAND.GET_ACTUAL(pathParams, requestBody),
    queryFn: () => officialDemandService.getODActual(pathParams, requestBody),
    placeholderData: keepPreviousData,
    ...options,
  });
  return {
    data: data,
    isLoading,
    onRefetch: refetch,
  };
};
