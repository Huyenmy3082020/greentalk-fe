import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userService } from "../api";

import type { ApiResponse, UserDeleteRequest, UserFilter, UserResponse } from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { notification } from "@/lib/notification";

export function useListUserQuery(filter: UserFilter) {
  const query = useQuery<UserResponse>({
    queryKey: QUERY_KEYS.USER.LIST(filter),
    queryFn: () => userService.getListUser(filter),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export const useUserMutations = () => {
  const queryClient = useQueryClient();
  /**
   * Invalidate user list cache
   */
  const invalidateUserList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.USER.LIST(),
      exact: false,
    });
  };
  /**
   *   * Delete single user mutation
   */
  const deleteMutation = useMutation({
    mutationFn: (dto: UserDeleteRequest) => userService.deleteUser(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateUserList();
      notification.success(data.message);
    },
  });
  return {
    // Delete single mutation
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,
  };
};
