import { useQuery } from "@tanstack/react-query";

import { graphicService } from "../api";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
export function useGraphicQuery(graphicId: number) {
  const query = useQuery({
    queryKey: QUERY_KEYS.GRAPHIC.GET_GRAPH(graphicId),
    queryFn: () => graphicService.getGraphic(graphicId),
    staleTime: Infinity, // CONFIG KHÔNG ĐỔI
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
