import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";

import { graphicService } from "../api";

import type {
  ApiResponse,
  AppError,
  GraphicDeleteItemRequest,
  GraphicGetPointStatusParam,
  GraphicLinkMasterParam,
  GraphicLinkMasterResponse,
  GraphicListGraphResponse,
  GraphicListQuery,
  GraphicListResponse,
  GraphicObjectResponse,
  GraphicPointListResponse,
  GraphicRegisterRequest,
  GraphicSaveObjectRequest,
  GraphicSavePointIndexRequest,
  GraphicSaveRequest,
  GraphicUpdateStackOrder,
  PointGraphResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { queryClient } from "@/providers/query-client";
const REFRESH_INTERVAL_MS = 60 * 1000;
export function useGraphicQuery(graphicId: number) {
  const query = useQuery<GraphicObjectResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_GRAPH(graphicId),
    queryFn: () => graphicService.getGraphicObject({ graphicId }),
    staleTime: Infinity,
    refetchInterval: REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: true,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export function useGraphicListQuery(param?: GraphicListQuery) {
  const query = useQuery<GraphicListResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_LIST(param),
    queryFn: () => graphicService.getGraphicList(param),
    refetchInterval: REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: true,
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
      refetchInterval: REFRESH_INTERVAL_MS,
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
      refetchInterval: REFRESH_INTERVAL_MS,
      refetchIntervalInBackground: true,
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

  const invalidateGraphicList = async (param: GraphicGetPointStatusParam) => {
    await queryClient.invalidateQueries({
      queryKey: [QUERY_KEYS.GRAPHIC.GET_POINT_STATUS, param.graphicId, param.graphicObjectId],
    });
  };

  const createMutation = useMutation({
    mutationFn: (payload: GraphicGetPointStatusParam) => graphicService.lockSecession(payload),

    onSuccess: async (_, variables) => {
      await invalidateGraphicList(variables);
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    create: createMutation.mutateAsync,
  };
};

export const useGraphicMutations = () => {
  const queryClient = useQueryClient();

  const invalidateGraphicList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.GRAPHIC.GET_LIST(),
      exact: false,
    });
  };

  const deleteManyMutation = useMutation({
    mutationFn: (graphicIds: number[]) => graphicService.deleteGraphic(graphicIds),

    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateGraphicList();
      notification.success(data?.message);
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    removeMany: deleteManyMutation.mutateAsync,
    isDeletingMany: deleteManyMutation.isPending,
    deleteManyError: deleteManyMutation.error,
  };
};

export const useRegisterGraphicMutation = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload: GraphicRegisterRequest) => graphicService.registerGraphic(payload),

    onSuccess: async (variables) => {
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.GRAPHIC.GET_GRAPH(Number(variables?.graphicId)),
      });
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    create: createMutation.mutateAsync,
    data: createMutation.data,
    isLoading: createMutation.isPending,
    error: createMutation.error,
  };
};
export const useGetGraphicPointQuery = (enabled: boolean = true) => {
  const query = useQuery<GraphicPointListResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.GET_LIST_POINT,
    queryFn: () => graphicService.getGraphicPointList(),
    enabled: enabled,
  });

  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
export const useSaveGraphicIndexPointMutation = () => {
  const invalidateGraphicList = async (graphicId: number) => {
    await queryClient.invalidateQueries({
      queryKey: [QUERY_KEYS.GRAPHIC.GET_GRAPH, graphicId],
    });
  };
  const updateSaveIndexPoint = useMutation({
    mutationFn: (payload: GraphicSavePointIndexRequest) => graphicService.saveIndexPoint(payload),
    onSuccess: (_, variables) => {
      invalidateGraphicList(variables.graphicId);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    updatePosition: updateSaveIndexPoint.mutateAsync,
  };
};
export const useDeleteGraphicItemMutation = () => {
  const invalidateGraphicList = async (graphicId: number) => {
    await queryClient.invalidateQueries({
      queryKey: [QUERY_KEYS.GRAPHIC.CREATE_GRAPH, graphicId],
    });
  };
  const deleteGraphic = useMutation({
    mutationFn: (payload: GraphicDeleteItemRequest) => graphicService.deleteGraphicItem(payload),
    onSuccess: (_, variables) => {
      invalidateGraphicList(variables.graphicId);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    deleteGraphicItem: deleteGraphic.mutateAsync,
  };
};
export const useGraphicUpdateStackOrderMutation = () => {
  const updateStackOrder = useMutation({
    mutationFn: (payload: GraphicUpdateStackOrder) => graphicService.updateStackOrder(payload),

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    updateStackOrder: updateStackOrder.mutateAsync,
  };
};
export const useSaveGraphicMutation = () => {
  const saveGraphic = useMutation({
    mutationFn: (payload: GraphicSaveRequest) => graphicService.saveGraphic(payload),

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    saveGraphic: saveGraphic.mutateAsync,
  };
};

export const useSaveGraphicObjectMutation = () => {
  const queryClient = useQueryClient();

  const saveGraphicObject = useMutation({
    mutationFn: (payload: GraphicSaveObjectRequest) => graphicService.saveGraphicObject(payload),

    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.GRAPHIC.GET_GRAPH(variables.graphicId),
      });
      notification.success(_data?.message);
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    saveGraphicObject: saveGraphicObject.mutateAsync,
  };
};
export function useGraphicListGraphQuery(enabled?: boolean) {
  const query = useQuery<GraphicListGraphResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.LIST_GRAPH(),
    queryFn: () => graphicService.getListGraph(),
    enabled,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useGraphicLinkMasterQuery(param: GraphicLinkMasterParam, enabled?: boolean) {
  const query = useQuery<GraphicLinkMasterResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.LINK_MASTER(param),
    queryFn: () => graphicService.getGraphicLinkMaster(param),
    enabled,
    refetchOnMount: true,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function usePointGraphQuery(graphId: number, enabled?: boolean) {
  const query = useQuery<PointGraphResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.POINT_GRAPH(graphId),
    queryFn: () => graphicService.getListPointGraph(graphId),
    enabled,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export function usePointGraphUnitQuery(graphId: number, pointId: number, enabled?: boolean) {
  const query = useQuery<PointGraphResponse>({
    queryKey: QUERY_KEYS.GRAPHIC.POINT_GRAPH(graphId),
    queryFn: () => graphicService.getListPointUnitGraph(graphId, pointId),
    enabled,
  });

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
