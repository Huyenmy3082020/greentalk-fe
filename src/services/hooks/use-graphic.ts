import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import { graphicService } from "../api";

import type {
  AppError,
  GraphicGetPointStatusParam,
  GraphicListResponse,
  GraphicObjectResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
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

export function useCreateGraphicQueries(
  params: GraphicGetPointStatusParam[],
  enabled: boolean = true,
) {
  const results = useQueries({
    queries: params.map((query) => ({
      queryKey: [QUERY_KEYS.GRAPHIC.CREATE_GRAPHIC, query.graphicId, query.graphicObjectId],
      queryFn: () => graphicService.getCreateGraphic(query),
      enabled: enabled && !!query.graphicId && !!query.graphicObjectId,
    })),
  });

  const data = results.map((r) => r.data).filter(Boolean);

  const isLoading = results.some((r) => r.isLoading);
  const isError = results.some((r) => r.isError);

  return {
    results,
    data,
    isLoading,
    isError,
  };
}

export function useGraphicPointStatusQueries(
  params: GraphicGetPointStatusParam[],
  enabled: boolean = true,
) {
  const results = useQueries({
    queries: params.map((query) => ({
      queryKey: [QUERY_KEYS.GRAPHIC.GET_POINT_STATUS, query.graphicId, query.graphicObjectId],
      queryFn: () => graphicService.getGraphicPointStatus(query),
      enabled: enabled && !!query.graphicId && !!query.graphicObjectId,
    })),
  });

  const data = results.map((r) => r.data).filter(Boolean);

  const isLoading = results.some((r) => r.isLoading);
  const isError = results.some((r) => r.isError);

  return {
    results,
    data,
    isLoading,
    isError,
  };
}

export const useLockSecessionMutations = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload: GraphicGetPointStatusParam) => graphicService.lockSecession(payload),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          QUERY_KEYS.GRAPHIC.GET_POINT_STATUS,
          variables.graphicId,
          variables.graphicObjectId,
        ],
      });
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,
  };
};
