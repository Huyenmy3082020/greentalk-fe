import { useQuery } from "@tanstack/react-query";

import { controlListInfoService } from "../api/control-list.service";

import type { ControlListPoint } from "@/types/control-list.types";

import { QUERY_KEYS } from "@/lib/configs";

export const useControlListInfo = () => {
  const query = useQuery<ControlListPoint[]>({
    queryKey: QUERY_KEYS.CONTROL_LIST_INFO.GET_LIST,
    queryFn: () => controlListInfoService.getControlListInfo(),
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
