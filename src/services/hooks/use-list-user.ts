import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userService } from "../api";

import { QUERY_KEYS } from "@/lib/configs/query-keys";

export function useListUser() {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.USER.LIST,
    queryFn: () => userService.getListUser(),
    staleTime: 30_000,
  });
  return {
    data: data ?? [],
    isLoading,
  };
}
export const useUserMutations = () => {
  const queryClient = useQueryClient();

  /**
   * Invalidate user list cache
   */
  const invalidateUserList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.USER.LIST,
    });
  };
  /**
   * Delete many users mutation
   */
  const deleteManyMutation = useMutation({
    mutationFn: async (userIds: string[]) => {
      await Promise.allSettled(userIds.map((id) => userService.deleteUser(id)));
    },
    onSuccess: invalidateUserList,
  });

  /**
   *   * Delete single user mutation
   */
  const deleteMutation = useMutation({
    mutationFn: (userId: string) => userService.deleteUser(userId),
    onSuccess: async () => {
      await invalidateUserList();
    },
  });
  return {
    // delete many mutation
    removeMany: deleteManyMutation.mutateAsync,
    isDeletingMany: deleteManyMutation.isPending,
    deleteManyError: deleteManyMutation.error,

    // Delete single mutation
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
  };
};
