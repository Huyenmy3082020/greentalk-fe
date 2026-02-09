import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { alarmService } from "../api";

import type { AlarmPopupViewParams, ApiResponse, AppError } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

/**
 * Hook used to periodically check for alarm popup data.
 * This hook polls the alarm popup API every 15 minutes to retrieve
 * newly generated alarm popups since the last successful fetch.
 * @returns
 * A React Query `UseQueryResult` object containing:
 * - data: alarm popup data (if available)
 * - status, error, isLoading, and other query states
 */
export const useAlarmPopupSearchQuery = () => {
  const queryClient = useQueryClient();
  const delayTime = 15 * 1000; // 15 seconds
  return useQuery({
    queryKey: QUERY_KEYS.ALARM.SEARCH_POPUP,
    queryFn: () => {
      // Get last time fetching
      const lastFetchedAt = queryClient.getQueryState(QUERY_KEYS.ALARM.SEARCH_POPUP)?.dataUpdatedAt;
      // Format time to yyyy/MM/dd HH:mm:ss
      const lastCheckTime = formatDateTime(
        lastFetchedAt ? lastFetchedAt : Date.now() - delayTime,
        "API_WITH_TIME",
      );
      return alarmService.searchAlertPopup({
        lastCheckTime,
      });
    },
    refetchInterval: delayTime,
    staleTime: delayTime,
    gcTime: 5 * 60 * 1000,
  });
};

/**
 * Hook to get warning information when an event exists
 * @param eventId
 * The unique identifier of the alarm event.
 * @returns
 * An object containing:
 * - data: the response data returned from the view alarm popup API
 */
export const useAlarmPopupViewQuery = (eventId: string) => {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.ALARM.SEARCH_VIEW(eventId),
    queryFn: () =>
      alarmService.viewAlertPopup({
        eventId,
      }),
  });
  return {
    data,
    isLoading,
  };
};

/**
 * Hook to manage the action of alarm popup
 * @returns
 */
export const useAlarmPopupMutations = () => {
  const confirmAlarmMutation = useMutation<ApiResponse, AppError, AlarmPopupViewParams>({
    mutationFn: alarmService.confirmAlertPopup,
  });

  return {
    confirmAlarm: confirmAlarmMutation.mutateAsync,
    isMutating: confirmAlarmMutation.isPending,
  };
};
