import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  SurveillanceInfoAlertHistoryRequest,
  SurveillanceInfoDeletePeriodGroupRequest,
  SurveillanceInfoListRequest,
} from "@/types";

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

export const useSurveillanceInfoDetailQuery = (pointId?: number) => {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(pointId),
    queryFn: () => surveillanceInfoService.getSurveillanceInfoDetail(pointId ?? 0),
    enabled: !!pointId && pointId > 0,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading || detailQuery.isFetching,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};

interface UseSurveillanceAlertHistoryQueryProps {
  payload?: SurveillanceInfoAlertHistoryRequest;
  enabled?: boolean;
}

export const useSurveillanceAlertHistoryQuery = ({
  payload,
  enabled = true,
}: UseSurveillanceAlertHistoryQueryProps) => {
  const alertHistoryQuery = useQuery({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_ALERT_HISTORY(payload),
    queryFn: () =>
      surveillanceInfoService.getSurveillanceAlertHistory({
        surveillanceId: payload?.surveillanceId ?? "",
      }),
    enabled: enabled && !!payload?.surveillanceId,
  });

  return {
    data: alertHistoryQuery.data ?? [],
    isLoading: alertHistoryQuery.isLoading || alertHistoryQuery.isFetching,
    isError: alertHistoryQuery.isError,
    error: alertHistoryQuery.error,
    refetch: alertHistoryQuery.refetch,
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

  const invalidateSurveillanceInfoDetail = async (pointId: number) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_DETAIL(pointId),
      exact: true,
    });
  };

  const invalidateSurveillanceAlertHistory = async (
    payload?: SurveillanceInfoAlertHistoryRequest,
  ) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.SURVEILLANCE_INFO.GET_ALERT_HISTORY(payload),
      exact: false,
    });
  };

  const deleteMutation = useMutation({
    mutationFn: (pointId: number) => surveillanceInfoService.deleteSurveillanceInfo(pointId),
  });

  const deletePeriodGroupMutation = useMutation({
    mutationFn: (payload: SurveillanceInfoDeletePeriodGroupRequest) =>
      surveillanceInfoService.deleteSurveillancePeriodGroup(payload),
  });

  return {
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    removePeriodGroup: deletePeriodGroupMutation.mutateAsync,
    isDeletingPeriodGroup: deletePeriodGroupMutation.isPending,
    deletePeriodGroupError: deletePeriodGroupMutation.error,

    invalidateSurveillanceInfoList,
    invalidateSurveillanceInfoDetail,
    invalidateSurveillanceAlertHistory,
  };
};
