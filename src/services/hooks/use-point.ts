import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { pointService } from "../api/point.service";

import type { PointType } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface Props {
  onSuccess?: (data: PointType[]) => void;
  options?: Omit<UseQueryOptions<PointType[]>, "queryKey" | "queryFn">;
}
export const usePointTypeListQuery = ({ onSuccess, options }: Props) => {
  const listQuery = useQuery<PointType[]>({
    queryKey: QUERY_KEYS.POINT.GET_POINT_TYPE_LIST,
    queryFn: () => pointService.getPointTypeList(),
    staleTime: 5 * 60 * 1000, // 5 minutes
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
