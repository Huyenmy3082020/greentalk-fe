import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { pointSelectService } from "../api";

import type { DemandPointSelect, DemandPointSelectQueryParams } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface Props {
  queryParams: DemandPointSelectQueryParams;
  options?: Omit<UseQueryOptions<DemandPointSelect[]>, "queryKey" | "queryFn">;
}
export const useDemandPointsSelectQuery = ({ queryParams, options }: Props) => {
  const { data, isLoading, refetch } = useQuery<DemandPointSelect[]>({
    queryKey: QUERY_KEYS.POINT.GET_DEMAND_POINT_UN_SELECT(queryParams),
    queryFn: () => pointSelectService.getDemandPointSelectList(queryParams),
    staleTime: 1 * 60 * 1000,
    ...options,
  });

  return {
    data: data ?? [],
    isLoading,
    onRefetch: refetch,
  };
};
