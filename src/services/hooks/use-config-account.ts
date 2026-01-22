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
    ApiResponse<FavoritePointConfig[]>,
    AxiosError<ApiResponse<null>>,
    FavoritePointConfigRequest[]
  >({
    mutationFn: (payload) => accountService.postFavoritePointConfig(payload),
    onSuccess: (data) => {
      notification.success(data.message);
      // Invalidate all favorite point config queries
      queryClient.invalidateQueries({
        queryKey: ["account", "favorite-point-config"],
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
    ApiResponse<SimpleGraphPointConfig[]>,
    AxiosError<ApiResponse<null>>,
    SimpleGraphPointConfigRequest[]
  >({
    mutationFn: (payload) => accountService.postSimpleGraphPointConfig(payload),
    onSuccess: (data) => {
      notification.success(data.message);
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT.SIMPLE_GRAPH_POINT_CONFIG,
      });
    },
  });
};
