import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cyclePatternService } from "../api";

import type { ApiResponse, AppError } from "@/types";
import type {
  CyclePatternEditPayload,
  CyclePatternListResponse,
  CyclePatternRequest,
} from "@/types/cycle-pattern.types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const useCyclePatternQuery = (payload?: CyclePatternRequest) => {
  const query = useQuery<CyclePatternListResponse>({
    queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_LIST(payload),
    queryFn: () => cyclePatternService.getListCyclePattern(payload),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching || query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useCyclePatternDetailQuery = (cyclePatternId: string) => {
  const query = useQuery<CyclePatternEditPayload>({
    queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_DETAIL(cyclePatternId),
    queryFn: () => cyclePatternService.getCyclePatternDetail(cyclePatternId),
    enabled: !!cyclePatternId && cyclePatternId !== "",
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useCyclePatternMutations = () => {
  const queryClient = useQueryClient();

  /**
   * Invalidat cycle-pattern list cache refetch data new
   */
  const invalidateCyclePatternList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_LIST(),
      exact: false,
    });
  };
  const invalidateCyclePatternDetail = async (cyclePatternId: string) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_DETAIL(cyclePatternId),
      exact: false,
    });
  };
  // CREATE mutation
  const createMutation = useMutation({
    mutationFn: (payload: CyclePatternEditPayload) =>
      cyclePatternService.createCyclePattern(payload),
    onSuccess: async (data) => {
      await invalidateCyclePatternList();
      notification.success(data?.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  // UPDATE mutation
  const updateMutation = useMutation({
    mutationFn: ({
      cyclePatternId,
      payload,
    }: {
      cyclePatternId: number;
      payload: CyclePatternEditPayload;
    }) => cyclePatternService.updateCyclePattern(cyclePatternId, payload),
    onSuccess: async (data) => {
      await invalidateCyclePatternList();
      await invalidateCyclePatternDetail(String(data.data.cyclePatternId));
      notification.success(data?.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  // DELETE mutation
  const deleteMutation = useMutation({
    mutationFn: (cyclePatternId: string) => cyclePatternService.deleteCyclePattern(cyclePatternId),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateCyclePatternList();
      notification.success(data?.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  const deleteManyMutation = useMutation({
    mutationFn: async (cyclePatternIds: string[]) => {
      // Delete many cycle patterns
      await Promise.allSettled(
        cyclePatternIds.map((id) => cyclePatternService.deleteCyclePattern(id)),
      );
    },
    onSuccess: async () => {
      await invalidateCyclePatternList();
    },
  });

  return {
    // Create
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    // Update
    update: (cyclePatternId: number, payload: CyclePatternEditPayload) =>
      updateMutation.mutateAsync({ cyclePatternId, payload }),
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    // Delete
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    // Delete many
    removeMany: deleteManyMutation.mutateAsync,
    isDeletingMany: deleteManyMutation.isPending,
    deleteManyError: deleteManyMutation.error,

    // Tổng hợp trạng thái
    isMutating:
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      deleteManyMutation.isPending,
  };
};
