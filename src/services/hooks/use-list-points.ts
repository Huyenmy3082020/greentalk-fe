import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { listService } from "@/services/api";

export function useListPoints() {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.LIST.POINTS,
    queryFn: () => listService.getPoints(),
    staleTime: 30_000,
  });
  return {
    data: data ?? [],
    isLoading,
  };
}
