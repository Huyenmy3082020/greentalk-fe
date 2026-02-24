import { useMutation } from "@tanstack/react-query";

import { trendService } from "../api";

import type { ApiResponse, TrendQueryParams, TrendResponse } from "@/types";
import type { AxiosError } from "axios";

import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const useTrendGraph = () => {
  return useMutation<
    ApiResponse<TrendResponse>,
    AxiosError<ApiResponse<TrendResponse>>,
    TrendQueryParams
  >({
    mutationFn: (payload: TrendQueryParams) => trendService.getTrendData(payload),
    onSuccess: (response) => {
      notification.success(response.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });
};
