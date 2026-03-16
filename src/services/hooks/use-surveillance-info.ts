import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import type {
  ApiError,
  DeleteSurveillanceSettingsQueryParams,
  SurveillanceDetail,
  SurveillanceInfoListParams,
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { surveillanceInfoService } from "@/services/api";

export const useSurveillanceInfoListQuery = (payload?: SurveillanceInfoListParams) => {
  const listQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_LIST(payload),
    queryFn: () => surveillanceInfoService.getSurveillanceInfoList(payload),
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading || listQuery.isFetching,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

export const useSurveillanceInfoDetailQuery = (
  surveillanceId: string,
  options: Omit<UseQueryOptions<SurveillanceDetail>, "queryKey" | "queryFn">,
) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
    queryFn: () => surveillanceInfoService.getSurveillanceInfoDetail(surveillanceId),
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

export const useSurveillanceDetailAlertQuery = (
  surveillanceId: string,
  options: Omit<UseQueryOptions<SurveillanceDetail>, "queryKey" | "queryFn">,
) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_ALERT_HISTORY(surveillanceId),
    queryFn: () => surveillanceInfoService.getSurveillanceInfoDetailAlert(surveillanceId),
    ...options,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading || detailQuery.isFetching,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};

export const useSurveillanceInfoMutations = () => {
  const queryClient = useQueryClient();

  const invalidateSurveillanceInfoList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_LIST(),
      exact: false,
    });
  };

  const invalidateSurveillanceInfoDetail = async (surveillanceId: string) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
      exact: true,
    });
  };

  const deleteSurveillanceMutation = useMutation({
    mutationFn: (surveillanceId: string) =>
      surveillanceInfoService.deleteSurveillanceInfo(surveillanceId),
    onSuccess: (data) => {
      invalidateSurveillanceInfoList();
      if (data?.message) {
        notification.success(data?.message);
      }
    },
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  const deleteSurveillanceSetting = useMutation({
    mutationFn: (params: DeleteSurveillanceSettingsQueryParams) =>
      surveillanceInfoService.deleteSurveillanceSettings(params),
    onSuccess: ({ message }, params) => {
      if (params?.pointId) {
        invalidateSurveillanceInfoDetail(String(params?.pointId));
      }
      invalidateSurveillanceInfoList();
      if (message) {
        notification.success(message);
      }
    },
    onError: (error: ApiError) => {
      handleError(error);
    },
  });

  return {
    removeSurveillance: deleteSurveillanceMutation.mutateAsync,
    isSurveillanceDeleting: deleteSurveillanceMutation.isPending,
    removeSurveillanceSettings: deleteSurveillanceSetting.mutateAsync,
    isSurveillanceSettingsDeleting: deleteSurveillanceSetting.isPending,
  };
};

export const useSurveillanceTermDetail = (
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
