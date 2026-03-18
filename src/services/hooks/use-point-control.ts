import { useQuery } from "@tanstack/react-query";

import { pointControlService } from "../api";

import type { ControlGroup, ControlListPoint } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

/**
 * Description: Mock data for the control list when API is unavailable.
 */

/**
 * Description: Hook to fetch point control list info.
 * Falls back to mock data when API returns empty.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export const usePointControlListInfo = (groupId: number[]) => {
  const queryParam = groupId.map((id) => `groupId=${id}`).join("&");
  const query = useQuery<ControlListPoint[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST(queryParam),
    queryFn: () => pointControlService.getPointControlListInfo(queryParam),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Hook to fetch point control list info.
 * Falls back to mock data when API returns empty.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export const useGroupControlListInfo = () => {
  const query = useQuery<ControlGroup[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_GROUP_CONTROL_LIST,
    queryFn: () => pointControlService.getGroupControlListInfo(),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
