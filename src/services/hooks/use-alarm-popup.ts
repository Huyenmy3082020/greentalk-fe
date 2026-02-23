import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import { alarmService } from "../api";

import type {
  AlarmPopupSearchResponse,
  AlarmPopupViewParams,
  ApiResponse,
  AppError,
} from "@/types";

import { QUERY_KEYS, STORAGE_KEYS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";

interface Props {
  options?: Omit<UseQueryOptions<AlarmPopupSearchResponse>, "queryKey" | "queryFn">;
}

/**
 * Hook used to periodically check for alarm popup data.
 * This hook polls the alarm popup API every 15 minutes to retrieve
 * newly generated alarm popups since the last successful fetch.
 * @returns
 * A React Query `UseQueryResult` object containing:
 * - data: alarm popup data (if available)
 * - status, error, isLoading, and other query states
 */
export const useAlarmPopupSearchQuery = ({ options }: Props) => {
  const queryClient = useQueryClient();
  const delayTime = 15 * 1000; // 15 seconds
  return useQuery({
    queryKey: QUERY_KEYS.ALARM.SEARCH_POPUP,
    queryFn: () => {
      /**Priority taken from React Query (subsequent refetching)*/
      const reactQueryLastFetch = queryClient.getQueryState(
        QUERY_KEYS.ALARM.SEARCH_POPUP,
      )?.dataUpdatedAt;

      let lastFetchedAt: number;

      if (reactQueryLastFetch) {
        /** There is already data in the session → normal use */
        lastFetchedAt = reactQueryLastFetch;
      } else {
        // First time in session → check localStorage (from previous login)
        const savedTime = localStorage.getItem(STORAGE_KEYS.ALARM_LAST_FETCHED_AT);

        lastFetchedAt = savedTime ? Number(savedTime) : Date.now();

        /** Delete after use, avoid reuse in the next session */
        localStorage.removeItem(STORAGE_KEYS.ALARM_LAST_FETCHED_AT);
      }

      const lastCheckTime = formatDateTime(lastFetchedAt, "API_WITH_TIME");

      return alarmService.searchAlertPopup({ lastCheckTime });
    },
    refetchInterval: delayTime,
    staleTime: delayTime,
    gcTime: 5 * 60 * 1000,
    ...options,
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
