import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userService } from "../api";

import type {
  ApiResponse,
  AppError,
  EmailPointConfig,
  UserDeleteRequest,
  UserFilter,
  UserRequest,
  UserResponse,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

/**
 * Hook to fetch user list with filter
 *
 * @param filter - User filter criteria
 * @returns User list data and query states
 *
 * Configuration:
 * - `staleTime: 5 * 60 * 1000` (5 minutes):
 *   Data is considered "fresh" for 5 minutes. During this time, React Query
 *   won't refetch data on component remount or window focus. This reduces
 *   unnecessary API calls for data that doesn't change frequently.
 *
 * - `retry: false`:
 *   Disables automatic retry on failed requests. By default, React Query
 *   retries failed queries 3 times. Setting to false means if the API fails,
 *   it won't retry automatically. Useful for user-facing queries where you
 *   want to show error immediately instead of waiting for retries.
 */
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

export function useEmailConfigQuery(id: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.USER.EMAIL_CONFIG(id),
    queryFn: () => userService.getEmailConfigDetail(id),
    enabled: !!id,
  });
  return {
    data: query.data,
    isLoading: query.isLoading || query.isFetching,
    enabled: !!id,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useUserDetailQuery(id: string) {
  const query = useQuery({
    queryKey: QUERY_KEYS.USER.DETAIL(id),
    queryFn: () => userService.getUserById(id),
    enabled: !!id,
  });
  return {
    data: query.data,
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useMenuItemsQuery(userType: number) {
  const query = useQuery({
    queryKey: QUERY_KEYS.USER.MENU_ITEMS(userType), // Include userType in query key for proper cache invalidation
    queryFn: () => userService.getMenuItems(userType),
    staleTime: 0, // Always fetch fresh data when userType changes
    enabled: !!userType && userType > 0,
    retry: false,
  });
  return {
    data: query.data,
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useUserGroupsQuery() {
  const query = useQuery({
    queryKey: QUERY_KEYS.USER.USER_GROUPS(),
    queryFn: () => userService.getAllPointGroups(),
  });
  return {
    data: query.data,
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
      queryKey: ["user", "list"],
      exact: false,
    });
  };

  /**
   * Invalidate user detail cache
   */
  const invalidateUserDetail = async (id?: string) => {
    if (id) {
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.USER.DETAIL(id),
        exact: false,
      });
    }
    // Also invalidate all user details
    await queryClient.invalidateQueries({
      queryKey: ["user", "detail"],
      exact: false,
    });
  };

  /**
   * Create user mutation
   */
  const createUserMutation = useMutation({
    mutationFn: (dto: UserRequest) => userService.createUser(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateUserList();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  /**
   * Update user mutation
   */
  const updateUserMutation = useMutation({
    mutationFn: ({ dto, id }: { dto: UserRequest; id: string }) => userService.updateUser(dto, id),
    onSuccess: async (data: ApiResponse<void>, variables) => {
      await invalidateUserList();
      await invalidateUserDetail(variables.id);
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  /**
   * Delete single user mutation
   */
  const deleteMutation = useMutation({
    mutationFn: (dto: UserDeleteRequest) => userService.deleteUser(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateUserList();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  /**
   * Update email config mutation
   */
  const updateEmailConfigMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EmailPointConfig }) =>
      userService.updateEmailConfig(id, payload),
    onSuccess: async (data: ApiResponse<void>, variables) => {
      // Invalidate user list (for userPopupEffective field)
      await invalidateUserList();
      // Invalidate user detail
      await invalidateUserDetail(variables.id);
      // Invalidate email config
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.USER.EMAIL_CONFIG(variables.id),
        exact: false,
      });
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    // Create user mutation
    createUser: createUserMutation.mutateAsync,
    isCreatingUser: createUserMutation.isPending,
    createUserError: createUserMutation.error,

    // Update user mutation
    updateUser: updateUserMutation.mutateAsync,
    isUpdatingUser: updateUserMutation.isPending,
    updateUserError: updateUserMutation.error,

    // Delete single mutation
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    // Update email config mutation
    updateEmailConfig: updateEmailConfigMutation.mutateAsync,
    isUpdatingEmailConfig: updateEmailConfigMutation.isPending,
    updateEmailConfigError: updateEmailConfigMutation.error,
  };
};
