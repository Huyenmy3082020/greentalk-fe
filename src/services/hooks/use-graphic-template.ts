import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { graphicService } from "../api";

import type { ApiResponse, AppError } from "@/types";
import type {
  GraphicTemplateListResponse,
  GraphicTemplateRequest,
  TemplateDetailResponse,
} from "@/types/graphic-template";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export function useGraphicTemplateListQuery() {
  const query = useQuery<GraphicTemplateListResponse>({
    queryKey: QUERY_KEYS.GRAPHIC_TEMPLATE.GET_LIST(),
    queryFn: () => graphicService.getGraphicTemplateList(),
    refetchOnMount: "always",
    staleTime: 0,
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

  const createTemplateMutation = useMutation<
    ApiResponse<TemplateDetailResponse>,
    AppError,
    GraphicTemplateRequest
  >({
    mutationFn: (params: GraphicTemplateRequest) => graphicService.createTemplate(params),
    onSuccess: async (data: ApiResponse<TemplateDetailResponse>) => {
      notification.success(data?.message);
    },

    onError: (error: AppError) => {
      handleError(error, true);
    },
  });
  const updateTemplateMutation = useMutation({
    mutationFn: (params: GraphicTemplateRequest) => graphicService.updateTemplate(params),
    onSuccess: async (data) => {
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
    createTemplate: createTemplateMutation.mutateAsync,
    isCreateTemplate: createTemplateMutation.isPending,
    createTemplateError: createTemplateMutation.error,
    updateTemplate: updateTemplateMutation.mutateAsync,
    updatedAt: updateTemplateMutation.data?.data.updateTime,
    isUpdateTemplate: updateTemplateMutation.isPending,
    updateTemplateError: updateTemplateMutation.error,
  };
};

/**
 * Hook to get point group detail by group ID
 * @param templateId - The group ID to get detail for
 * @param enabled - Whether to enable the query (default: true)
 */
export const useTemplateDetailQuery = (templateId: string, enabled = true) => {
  const detailQuery = useQuery<TemplateDetailResponse>({
    queryKey: QUERY_KEYS.GRAPHIC_TEMPLATE.GET_TEMPLATE_DETAIL(templateId),
    queryFn: () => graphicService.getTemplateDetail(templateId),
    enabled,
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: detailQuery.data,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    error: detailQuery.error,
    refetch: detailQuery.refetch,
  };
};
