import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { SurveillanceInfoListRequest } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { surveillanceInfoService } from "@/services/api";

export const useSurveillanceInfoListQuery = (payload?: SurveillanceInfoListRequest) => {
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

export const useSurveillanceInfoMutations = () => {
  const queryClient = useQueryClient();

  const invalidateSurveillanceInfoList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_LIST(),
      exact: false,
    });
  };

  const deleteMutation = useMutation({
    mutationFn: (pointId: number) => surveillanceInfoService.deleteSurveillanceInfo(pointId),
  });

  return {
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
    invalidateSurveillanceInfoList,
  };
};
