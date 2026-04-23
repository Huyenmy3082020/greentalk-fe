import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { deviceBatchService } from "../api/device-batch.service";

import type { ApiResponse, DevicePointBatchData, DevicePointsEditRequest } from "@/types";

import { QUERY_KEYS, ROUTES } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
export const useDevicePointBatchQuery = (deviceId: string) => {
  const navigate = useNavigate();

  const query = useQuery<DevicePointBatchData, Error>({
    queryKey: QUERY_KEYS.DEVICE.GET_POINT_BATCH(deviceId),
    queryFn: async () => {
      try {
        return await deviceBatchService.getDevicePointBatch(deviceId);
      } catch (err: any) {
        notification.error(err.response?.data?.message);
        navigate(ROUTES.DASHBOARD.UTILITY.DEVICE_LIST);
        throw err.response?.data?.message;
      }
    },
    enabled: !!deviceId?.trim(),
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isRefetching: query.isRefetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useDevicePointBatchMutations = () => {
  const registerMutation = useMutation({
    mutationFn: (payload: DevicePointsEditRequest) =>
      deviceBatchService.editDevicePointsBatch(payload),
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const deleteAllMutation = useMutation({
    mutationFn: (deviceId: string) => deviceBatchService.deleteAllDevicePoints(deviceId),
    onSuccess: async (data: ApiResponse<void>) => {
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,

    deleteAll: deleteAllMutation.mutateAsync,
    isDeletingAll: deleteAllMutation.isPending,
  };
};
