import { useQuery } from "@tanstack/react-query";

import type { FilterPoint } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { listService } from "@/services/api";

export function useListPointsQuery(filter: FilterPoint) {
  const query = useQuery({
    queryKey: QUERY_KEYS.LIST.POINTS(filter),
    queryFn: () => listService.getPoints(filter),
    staleTime: 30_000,
  });
  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
