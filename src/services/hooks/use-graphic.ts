import { useQuery } from "@tanstack/react-query";

import { graphicService } from "../api";

import type {
  GraphicGetPointStatusParam,
  GraphicGetPointStatusResponse,
  GraphicListResponse,
  GraphicObjectResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
export function useGraphicQuery(graphicId: number) {
  const query = useQuery<GraphicObjectResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_GRAPH(graphicId),
    queryFn: () => graphicService.getGraphicObject({ graphicId }),
    staleTime: Infinity,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export function useGraphicListQuery() {
  const query = useQuery<GraphicListResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_LIST,
    queryFn: () => graphicService.getGraphicList(),
    staleTime: Infinity,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export function useGraphicPointStatusQuery(
  query: GraphicGetPointStatusParam,
  enabled: boolean = true,
) {
  const result = useQuery<GraphicGetPointStatusResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_POINT_STATUS(query),
    queryFn: () => graphicService.getGraphicPointStatus(query),
    enabled,
  });

  return {
    data: result?.data,
    isLoading: result.isLoading,
    isError: result.isError,
    error: result.error,
  };
}
