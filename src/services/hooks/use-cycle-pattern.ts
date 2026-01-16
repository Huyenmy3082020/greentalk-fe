import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cyclePatternService } from "../api";

import type {
  CyclePatternListResponse,
  CyclePatternRequest,
  CyclePatternUpsertPayload,
} from "@/types/cycle-pattern.types";

import { QUERY_KEYS } from "@/lib/configs";
interface updateCyclePatternVariables {
  cyclePatternId: string;
  payload: CyclePatternUpsertPayload;
}
export const useCyclePatternQuery = (payload?: CyclePatternRequest) => {
  const query = useQuery<CyclePatternListResponse>({
    queryKey: QUERY_KEYS.CYCLE_PATTERN.GET_LIST(payload),
    queryFn: () => cyclePatternService.getListCyclePattern(payload),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data?.content ?? [],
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

  // CREATE mutation
  const createMutation = useMutation({
    mutationFn: (payload: CyclePatternUpsertPayload) =>
      cyclePatternService.createCyclePattern(payload),
    onSuccess: async () => {
      await invalidateCyclePatternList();
    },
  });

  // UPDATE mutation
  const updateMutation = useMutation({
    mutationFn: ({ cyclePatternId, payload }: updateCyclePatternVariables) =>
      cyclePatternService.updateCyclePattern(cyclePatternId, payload),
    onSuccess: async () => {
      await invalidateCyclePatternList();
    },
  });

  // DELETE mutation
  const deleteMutation = useMutation({
    mutationFn: (cyclePatternId: string) => cyclePatternService.deleteCyclePattern(cyclePatternId),
    onSuccess: async () => {
      await invalidateCyclePatternList();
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
    update: (cyclePatternId: string, payload: CyclePatternUpsertPayload) =>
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
