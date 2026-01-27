import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { alarmService } from "../api";

import type { AlarmConfirmBody, AlarmFilterQuery, AlarmListResponse } from "@/types/alarm.type";

import { QUERY_KEYS } from "@/lib/configs";

export const useAlarmListQuery = (filter: AlarmFilterQuery) => {
  const query = useQuery<AlarmListResponse>({
    queryKey: QUERY_KEYS.ALARM.GET_LIST(filter),
    queryFn: () => alarmService.getListAlarm(filter),
    staleTime: 5 * 60 * 1000,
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

  const confirmMutation = useMutation({
    mutationFn: (body: AlarmConfirmBody) => alarmService.confirmAlarm(body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ALARM.CONFIRM,
      });
    },
  });

  const cancelConfirmMutation = useMutation({
    mutationFn: (body: AlarmConfirmBody) => alarmService.cancelConfirmAlarm(body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ALARM.CANCEL_CONFIRM,
      });
    },
  });

  return {
    confirmAlarm: confirmMutation.mutateAsync,
    cancelConfirmAlarm: cancelConfirmMutation.mutateAsync,
    isLoading: confirmMutation.isPending || cancelConfirmMutation.isPending,
  };
};
