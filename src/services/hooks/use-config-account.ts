import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";

import { accountService } from "../api";

import type {
  ApiResponse,
  AppError,
  EmailPointConfig,
  FavoritePointConfig,
  // FavoritePointConfigRequest,
  PointConfig,
  PointConfigRequest,
  Profile,
  SimpleGraphPointConfig,
  UpdateUserProfileRequest,
  // SimpleGraphPointConfigRequest,
} from "@/types";
import type { AxiosError } from "axios";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

// Email Point Config
export const useGetEmailPointConfig = () => {
  return useQuery<EmailPointConfig>({
    queryKey: QUERY_KEYS.ACCOUNT.EMAIL_POINT_CONFIG,
    queryFn: () => accountService.getEmailPointConfig(),
  });
};

export const usePostEmailPointConfig = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<EmailPointConfig[]>,
    AxiosError<ApiResponse<null>>,
    EmailPointConfig
  >({
    mutationFn: (payload) => accountService.postEmailPointConfig(payload),
    onSuccess: (data) => {
      notification.success(data.message);
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT.EMAIL_POINT_CONFIG,
      });
    },
    onError: (error) => {
      handleError(error);
    },
  });
};

// Favorite Point Config
export interface UseGetFavoritePointConfigProps {
  demandType: number;
  options?: Omit<UseQueryOptions<FavoritePointConfig[]>, "queryKey" | "queryFn">;
}
export const useGetFavoritePointConfig = ({
  demandType,
  options,
}: UseGetFavoritePointConfigProps) => {
  return useQuery<FavoritePointConfig[]>({
    queryKey: QUERY_KEYS.ACCOUNT.FAVORITE_POINT_CONFIG(demandType),
    queryFn: () => accountService.getFavoritePointConfig(demandType),
    ...options,
  });
};

// Simple Graph Point Config
export const useGetSimpleGraphPointConfig = () => {
  return useQuery<SimpleGraphPointConfig[]>({
    queryKey: QUERY_KEYS.ACCOUNT.SIMPLE_GRAPH_POINT_CONFIG,
    queryFn: () => accountService.getSimpleGraphPointConfig(),
  });
};

export const usePostPointConfig = () => {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<PointConfig[]>,
    AxiosError<ApiResponse<null>>,
    PointConfigRequest[]
  >({
    mutationFn: (payload) => accountService.postPointConfig(payload),
    onSuccess: (data) => {
      notification.success(data.message);
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT.POINT_CONFIG,
      });
    },
    onError: (error) => {
      handleError(error);
    },
  });
};

export const useUpdateAccountSettings = () => {
  const createMutation = useMutation({
    mutationFn: (payload: UpdateUserProfileRequest) =>
      accountService.updateAccountSettings(payload),

    onSuccess: (data: ApiResponse<Profile>) => {
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });
  return {
    updateSettings: createMutation.mutateAsync,
    isUpdating: createMutation.isPending,
    updateError: createMutation.error,
  };
};
