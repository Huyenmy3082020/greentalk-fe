import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { ApiError, SurveillanceInfoListParams } from "@/types";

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

export const useSurveillanceInfoDetailQuery = (surveillanceId?: string) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
    queryFn: () => surveillanceInfoService.getSurveillanceInfoDetail(surveillanceId),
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

  // const invalidateSurveillanceInfoDetail = async (surveillanceId: string) => {
  //   await queryClient.invalidateQueries({
  //     queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(surveillanceId),
  //     exact: true,
  //   });
  // };

  const deleteMutation = useMutation({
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

  return {
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
  };
};
