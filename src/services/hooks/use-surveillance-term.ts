import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import { surveillanceInfoService } from "../api";

import type {
  ApiError,
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
  UpdateSurveillanceTermBasicInfoRequest,
  UpdateSurveillanceTermPeriodDateRequest,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const useSurveillanceTermDetailQuery = (
  params: SurveillanceTermDetailQueryParams,
  options?: Omit<UseQueryOptions<SurveillanceTermDetail>, "queryKey" | "queryFn">,
) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_TERM_DETAIL(params),
    queryFn: () => surveillanceInfoService.getSurveillanceTermDetail(params),
    staleTime: 0,
    ...options,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};

export const useSurveillanceTermDetailMutations = () => {
  const queryClient = useQueryClient();

  const invalidateSurveillanceTermDetail = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_TERM_DETAIL(),
      exact: false,
    });
  };

  const updateSurveillanceTermPeriodDateMutation = useMutation({
    mutationFn: (request?: UpdateSurveillanceTermPeriodDateRequest) =>
      surveillanceInfoService.updateSurveillanceTermPerioDate(request),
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

  const updateSurveillanceTermBasicInfoMutation = useMutation({
    mutationFn: (request?: UpdateSurveillanceTermBasicInfoRequest) =>
      surveillanceInfoService.updateSurveillanceTermBasicInfo(request),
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

  return {
    updatePeriodDate: updateSurveillanceTermPeriodDateMutation.mutateAsync,
    isUpdatingPeriodDate: updateSurveillanceTermPeriodDateMutation.isPending,
    updateBasicInfo: updateSurveillanceTermBasicInfoMutation.mutateAsync,
    isUpdatingBasicInfo: updateSurveillanceTermBasicInfoMutation.isPending,
  };
};
