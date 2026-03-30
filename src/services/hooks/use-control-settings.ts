import {
  keepPreviousData,
  useMutation,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { controlSettingService } from "../api";

import type {
  ApiListData,
  BatchControlPointResult,
  ControlExecutionRequest,
  ControlSettingSearchParams,
  ControlSettingsMode,
  ControlSettingsPointType,
  ControlSettingsUnit,
  GetControlSettingsPointTypeParams,
  GetControlSettingsUnitParams,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";

export const usePointControlSettingsMutation = () => {
  return useMutation({
    mutationFn: (params: ControlSettingSearchParams) =>
      controlSettingService.searchControlSettingsPoints(params),
  });
};

export const useControlSettingsPointTypeQuery = (
  params: GetControlSettingsPointTypeParams,
  options?: Omit<UseQueryOptions<ApiListData<ControlSettingsPointType>>, "queryKey" | "queryFn">,
) => {
  const query = useQuery<ApiListData<ControlSettingsPointType>>({
    queryKey: QUERY_KEYS.CONTROL_SETTING.GET_POINT_TYPE(params),
    queryFn: () => controlSettingService.getControlSettingsPointType(params),
    staleTime: 0,
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
    ...options,
  });
  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
  };
};

export const useControlSettingsUnitQuery = (
  mode: ControlSettingsMode,
  params: GetControlSettingsUnitParams,
  options?: Omit<UseQueryOptions<ApiListData<ControlSettingsUnit>>, "queryKey" | "queryFn">,
) => {
  const query = useQuery<ApiListData<ControlSettingsUnit>>({
    queryKey: QUERY_KEYS.CONTROL_SETTING.GET_UNIT(mode, params),
    queryFn: () => controlSettingService.getControlSettingsUnit(params),
    staleTime: 0,
    refetchOnMount: "always",
    ...options,
  });
  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
  };
};

export const useControlSettingExecutionMutation = () => {
  return useMutation<BatchControlPointResult[], Error, ControlExecutionRequest>({
    mutationFn: (payload) => controlSettingService.controlSettingsExecution(payload),
    onError: (error) => {
      handleError(error);
    },
  });
};
