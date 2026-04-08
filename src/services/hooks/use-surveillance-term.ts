import { useMutation, useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { surveillanceTermService } from "../api";

import type {
  ApiError,
  ApiResponse,
  CheckSurveillanceTermRegisterPeriodRequest,
  DeleteSurveillanceTermMonitoringParams,
  GetSurveillanceTermMonitoringSpecialParams,
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
  UpdateSurveillanceTermBasicInfoRequest,
  UpdateSurveillanceTermPeriodDateRequest,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { queryClient } from "@/providers/query-client";

export const useSurveillanceTermDetailQuery = (
  params: SurveillanceTermDetailQueryParams,
  options?: Omit<UseQueryOptions<ApiResponse<SurveillanceTermDetail>>, "queryKey" | "queryFn">,
) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_TERM.GET_TERM_DETAIL(params),
    queryFn: () => surveillanceTermService.getSurveillanceTermDetail(params),
    enabled: !!params.pointId,
    refetchOnMount: "always",
    staleTime: 0,
    gcTime: 0,
    ...options,
  });

  return {
    data: detailQuery?.data?.data,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};

export const prefetchSurveillanceTermDetail = async (params: SurveillanceTermDetailQueryParams) => {
  return await queryClient.fetchQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_TERM.GET_TERM_DETAIL(params),
    queryFn: () => surveillanceTermService.getSurveillanceTermDetail(params),
  });
};

export const useSurveillanceTermMonitoringSpecialQuery = (
  params: GetSurveillanceTermMonitoringSpecialParams,
) => {
  const query = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_TERM.GET_MONITORING_SPECIAL(params),
    queryFn: () => surveillanceTermService.getSurveillanceTermMonitoringSpecial(params),
    enabled: !!params.pointId,
    refetchOnMount: "always",
    staleTime: 0,
    gcTime: 0,
  });
  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const invalidateSurveillanceTermDetail = async (
  params?: SurveillanceTermDetailQueryParams,
) => {
  await queryClient.invalidateQueries({
    queryKey: QUERY_KEYS.SURVEILLANCE_TERM.GET_TERM_DETAIL(params),
    exact: !!params,
  });
};

export const invalidateSurveillanceMonitoringSpecial = async (
  params?: GetSurveillanceTermMonitoringSpecialParams,
) => {
  await queryClient.invalidateQueries({
    queryKey: QUERY_KEYS.SURVEILLANCE_TERM.GET_MONITORING_SPECIAL(params),
    exact: !!params,
  });
};

export const useSurveillanceTermDetailMutations = () => {
  const updateSurveillanceTermPeriodDateMutation = useMutation({
    mutationFn: (request?: UpdateSurveillanceTermPeriodDateRequest) =>
      surveillanceTermService.updateSurveillanceTermPerioDate(request),
    onSuccess: (data) => {
      invalidateSurveillanceTermDetail();
      invalidateSurveillanceMonitoringSpecial();
      if (data?.message) {
        notification.success(data?.message);
      }
    },
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  const updateSurveillanceTermBasicInfoMutation = useMutation({
    mutationFn: (request?: UpdateSurveillanceTermBasicInfoRequest) =>
      surveillanceTermService.updateSurveillanceTermBasicInfo(request),
    onSuccess: (data) => {
      invalidateSurveillanceTermDetail();
      if (data?.message) {
        notification.success(data?.message);
      }
    },
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  const deleteSurveillanceTermMonitoringPeriod = useMutation({
    mutationFn: (params?: DeleteSurveillanceTermMonitoringParams) =>
      surveillanceTermService.deleteSurveillanceTermMonitoring(params),
    onSuccess: (data) => {
      if (data?.message) {
        notification.success(data?.message);
      }
    },
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  const checkSurveillanceTermRegisterPeriod = useMutation({
    mutationFn: (request: CheckSurveillanceTermRegisterPeriodRequest) =>
      surveillanceTermService.checkSurveillanceTermRegisterPeriod(request),
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  return {
    updatePeriodDate: updateSurveillanceTermPeriodDateMutation.mutateAsync,
    isUpdatingPeriodDate: updateSurveillanceTermPeriodDateMutation.isPending,
    updateBasicInfo: updateSurveillanceTermBasicInfoMutation.mutateAsync,
    isUpdatingBasicInfo: updateSurveillanceTermBasicInfoMutation.isPending,
    deleteMonitoring: deleteSurveillanceTermMonitoringPeriod.mutateAsync,
    isDeletingMonitoring: deleteSurveillanceTermMonitoringPeriod.isPending,
    checkRegisterPeriod: checkSurveillanceTermRegisterPeriod.mutateAsync,
    isCheckingRegisterPeriod: checkSurveillanceTermRegisterPeriod.isPending,
  };
};
