import { useQuery } from "@tanstack/react-query";

import { unitService } from "../api";

import type { Unit } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const useUnitQuery = () => {
  const listQuery = useQuery<Unit[]>({
    queryKey: QUERY_KEYS.UNIT.GET_LIST,
    queryFn: () => unitService.getUnitList(),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
  });
  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
