import { useQuery } from "@tanstack/react-query";

import { pointGroupService } from "../api";

import type { PointGroup } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const usePointGroupQuery = () => {
  const listQuery = useQuery<PointGroup[]>({
    queryKey: QUERY_KEYS.POINT_GROUP.GET_LIST,
    queryFn: () => pointGroupService.getPointGroupList(),
  });

  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
