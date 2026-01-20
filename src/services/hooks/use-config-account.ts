import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { accountService } from "../api";

import type {
  ApiResponse,
  EmailPointConfig,
  FavoritePointConfig,
  FavoritePointConfigRequest,
  SimpleGraphPointConfig,
  SimpleGraphPointConfigRequest,
} from "@/types";
import type { AxiosError } from "axios";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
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
  });
};

// Favorite Point Config
export const useGetFavoritePointConfig = (demandType: string) => {
  return useQuery<FavoritePointConfig[]>({
    queryKey: QUERY_KEYS.ACCOUNT.FAVORITE_POINT_CONFIG(demandType),
    queryFn: () => accountService.getFavoritePointConfig(demandType),
    enabled: !!demandType,
  });
};

export const usePostFavoritePointConfig = () => {
  const queryClient = useQueryClient();

  return useMutation<
    FavoritePointConfig[],
    AxiosError<ApiResponse<null>>,
    FavoritePointConfigRequest
  >({
    mutationFn: (payload) => accountService.postFavoritePointConfig(payload),
    onSuccess: (_, variables) => {
      notification.success("Update favorite point config successfully");
      console.log(variables);
      // Invalidate queries that might be affected
      // Note: We might need to invalidate all demandTypes or just the one related to variables if possible
      // Since we don't know the exact demandType from the response always, we can invalidate all favorite configs
      // Or pass demandType in variables if it was part of the request payload (which it isn't directly in `FavoritePointConfigRequest` based on previous context, but usually it is).
      // For now, let's invalidate broadly or check if we can optimize.
      queryClient.invalidateQueries({
        queryKey: ["account", "favorite-point-config"], // Broad invalidation matching the prefix
      });
    },
  });
};

// Simple Graph Point Config
export const useGetSimpleGraphPointConfig = () => {
  return useQuery<SimpleGraphPointConfig[]>({
    queryKey: QUERY_KEYS.ACCOUNT.SIMPLE_GRAPH_POINT_CONFIG,
    queryFn: () => accountService.getSimpleGraphPointConfig(),
  });
};

export const usePostSimpleGraphPointConfig = () => {
  const queryClient = useQueryClient();

  return useMutation<
    SimpleGraphPointConfig[],
    AxiosError<ApiResponse<null>>,
    SimpleGraphPointConfigRequest
  >({
    mutationFn: (payload) => accountService.postSimpleGraphPointConfig(payload),
    onSuccess: () => {
      notification.success("Update simple graph point config successfully");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT.SIMPLE_GRAPH_POINT_CONFIG,
      });
    },
  });
};
