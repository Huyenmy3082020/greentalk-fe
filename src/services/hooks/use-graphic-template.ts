import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { graphicService } from "../api";

import type { ApiResponse, AppError } from "@/types";
import type { GraphicTemplateListResponse } from "@/types/graphic-template";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export function useGraphicTemplateListQuery() {
  const query = useQuery<GraphicTemplateListResponse>({
    queryKey: QUERY_KEYS.GRAPHIC_TEMPLATE.GET_LIST(),
    queryFn: () => graphicService.getGraphicTemplateList(),
    staleTime: Infinity,
    refetchInterval: 60 * 1000,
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

export const useGraphicTemplateMutations = () => {
  const queryClient = useQueryClient();

  const invalidateGraphicList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.GRAPHIC_TEMPLATE.GET_LIST(),
      exact: false,
    });
  };

  const deleteManyMutation = useMutation({
    mutationFn: (graphicTemplateIds: number[]) =>
      graphicService.deleteGraphicTemplate(graphicTemplateIds),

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
