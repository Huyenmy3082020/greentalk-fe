import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type AxiosError } from "axios";

import type {
  GetInfoSettingParams,
  SurveillanceInfoSettingRequestBody,
  SurveillanceInfoSettingResponse,
} from "@/types";
import type { ApiResponse } from "@/types/api.types";
import type { AppError } from "@/types/error.types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { surveillanceInfoSettingService } from "@/services/api/surveillance-info-setting.service";

export const useSurveillanceInfoSettingQuery = (params: GetInfoSettingParams) => {
  const apiParams = { ...params, type: params.suType ?? params.type };
  return useQuery<SurveillanceInfoSettingResponse, AxiosError>({
    queryKey: QUERY_KEYS.SURVEILLANCE_INFO_SETTING.get(apiParams),
    queryFn: async () => surveillanceInfoSettingService.getInfoSetting(apiParams),
    enabled: !!params.pointId,
    staleTime: 0,
    refetchOnMount: true,
  });
};

interface UseSurveillanceInfoSettingMutationsProps {
  successMessage?: string;
  errorMessage?: string;
}

export const useSurveillanceInfoSettingMutations = (
  props?: UseSurveillanceInfoSettingMutationsProps,
) => {
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (payload: SurveillanceInfoSettingRequestBody) => {
      const res = await surveillanceInfoSettingService.saveInfoSetting(payload);
      return res as unknown as ApiResponse<string>;
    },
    onSuccess: async (data: ApiResponse<string>) => {
      notification.success(data?.message || props?.successMessage || "");
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.SURVEILLANCE_INFO_SETTING.base,
      });
    },
    onError: (error: AppError) => {
      const appErr = handleError(error, false);
      const backendMessage =
        (error as unknown as AxiosError<{ message?: string }>)?.response?.data?.message ||
        (appErr?.details as { message?: string })?.message;
      notification.error(backendMessage || props?.errorMessage || "");
    },
  });

  return {
    saveInfoSettingMutation: saveMutation.mutateAsync,
    isSaveInfoSetting: saveMutation.isPending,
  };
};
