import { useQuery } from "@tanstack/react-query";

import { pointControlService } from "../api";

import type { ControlListPoint } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const usePointControlListInfo = () => {
  const query = useQuery<ControlListPoint[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST,
    queryFn: () => pointControlService.getPointControlListInfo(),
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
