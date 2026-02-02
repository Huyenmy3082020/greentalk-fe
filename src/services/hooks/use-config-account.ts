import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { accountService } from "../api";

import type {
  ApiResponse,
  EmailPointConfig,
  FavoritePointConfig,
  // FavoritePointConfigRequest,
  PointConfig,
  PointConfigRequest,
  SimpleGraphPointConfig,
  // SimpleGraphPointConfigRequest,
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
    onError: (error) => {
      const message = error.response?.data?.message || error.message || "Update failed";
      notification.error(message);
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
      const message = error.response?.data?.message || error.message || "Update failed";
      notification.error(message);
    },
  });
};
