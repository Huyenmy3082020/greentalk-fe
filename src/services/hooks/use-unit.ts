import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { unitService } from "../api";

import type { Unit } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface Props {
  onSuccess?: (data: Unit[]) => void;
  options?: Omit<UseQueryOptions<Unit[]>, "queryKey" | "queryFn">;
}
export const useUnitListQuery = ({ onSuccess, options }: Props) => {
  const listQuery = useQuery<Unit[]>({
    queryKey: QUERY_KEYS.UNIT.GET_LIST,
    queryFn: () => unitService.getUnitList(),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
    ...options,
  });

  React.useEffect(() => {
    if (listQuery.data && listQuery.data?.length > 0) {
      onSuccess?.(listQuery.data);
    }
  }, [listQuery.data, onSuccess]);

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
