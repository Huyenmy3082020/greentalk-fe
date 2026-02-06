import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { alarmService } from "../api";

import type { ApiResponse } from "@/types";
import type {
  AlarmFilterQuery,
  AlarmListResponse,
  UpdateAlarmConfirmBody,
} from "@/types/alarm.type";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const useAlarmListQuery = (filter: AlarmFilterQuery) => {
  const query = useQuery<AlarmListResponse>({
    queryKey: QUERY_KEYS.ALARM.GET_LIST(filter),
    queryFn: () => alarmService.getListAlarm(filter),
    staleTime: 5 * 60 * 1000,
    enabled: !!filter,
    retry: false,
  });

  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
export const useAlarmMutations = () => {
  const queryClient = useQueryClient();
  const invalidateAlarmList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.ALARM.GET_LIST(),
      exact: false,
    });
  };
  const updateConfirmMutation = useMutation({
    mutationFn: (body: UpdateAlarmConfirmBody) => alarmService.updateConfirmAlarm(body),
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data?.message);
      await invalidateAlarmList();
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const downloadAlarmMutation = useMutation({
    mutationFn: (filter: AlarmFilterQuery) => alarmService.downloadAlarm(filter),
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    updateConfirmAlarm: updateConfirmMutation.mutateAsync,
    isLoading: updateConfirmMutation.isPending,

    downloadAlarm: downloadAlarmMutation.mutateAsync,
    isLoadingDownload: downloadAlarmMutation.isPending,
    isPendingDownload: downloadAlarmMutation.isPending,
    isErrorDownload: downloadAlarmMutation.isError,
  };
};
