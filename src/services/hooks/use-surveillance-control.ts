import { useMutation, useQuery } from "@tanstack/react-query";

import { surveillanceControlService } from "../api";

import type {
  ListAoEnum,
  ApiResponse,
  AppError,
  SearchPoint,
  SurveillanceControlListParams,
  SurveillanceControlResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export function useSurveillanceControlQuery(
  params: SurveillanceControlListParams,
  enabled: boolean,
) {
  const query = useQuery<SurveillanceControlResponse>({
    queryKey: QUERY_KEYS.SURVEILLANCE_CONTROL.GET_LIST(params),
    queryFn: () => surveillanceControlService.getSurveillanceControlList(params),
    refetchOnMount: "always",
    staleTime: 0,
    enabled: enabled,
  });

  return {
    data: query?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export const useSurveillanceControlMutations = () => {
  const registerControlSettingMutation = useMutation({
    mutationFn: (body: SurveillanceControlResponse) =>
      surveillanceControlService.registerControlSetting(body),
    onSuccess: async (data: ApiResponse<string>) => {
      notification.success(data?.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });
  const getListPointMutation = useMutation<SearchPoint[], AppError, string>({
    mutationFn: (groupId: string) =>
      surveillanceControlService.getSurveillanceControlPointList({ groupId }),

    onError: (error) => {
      handleError(error, true);
    },
  });
  const getListAoEnumPointMutation = useMutation<ListAoEnum, AppError, string>({
    mutationFn: (groupId: string) => surveillanceControlService.getListAoEnumPoint({ groupId }),
    onError: (error) => {
      handleError(error, true);
    },
  });

  return {
    registerControlSettingMutation: registerControlSettingMutation.mutateAsync,
    isRegisterControlSetting: registerControlSettingMutation.isPending,
    getListPointMutation: getListPointMutation.mutateAsync,
    isLoadingGetListPoint: getListPointMutation.isPending,
    getListAoEnumPoint: getListAoEnumPointMutation.mutateAsync,
    isGetListAoEnumPoint: getListAoEnumPointMutation.mutateAsync,
  };
};
