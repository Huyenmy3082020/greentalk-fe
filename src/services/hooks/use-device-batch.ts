import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deviceBatchService } from "../api/device-batch.service";

import type { ApiResponse, DevicePointBatchData, DevicePointsEditRequest } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

export const useDevicePointBatchQuery = (deviceId: string) => {
  const query = useQuery<DevicePointBatchData>({
    queryKey: QUERY_KEYS.DEVICE.GET_POINT_BATCH(deviceId),
    queryFn: () => deviceBatchService.getDevicePointBatch(deviceId),
    enabled: deviceId !== null && deviceId !== undefined && String(deviceId).trim() !== "",
    refetchOnMount: "always",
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
  const queryClient = useQueryClient();

  const refetchDevicePointBatch = async (deviceId: string) => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DEVICE.GET_POINT_BATCH(deviceId),
    });
  };

  const registerMutation = useMutation({
    mutationFn: (payload: DevicePointsEditRequest) =>
      deviceBatchService.editDevicePointsBatch(payload),
    onSuccess: async (data: ApiResponse<void>, variables) => {
      refetchDevicePointBatch(String(variables.deviceId));
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const deleteAllMutation = useMutation({
    mutationFn: (deviceId: string) => deviceBatchService.deleteAllDevicePoints(deviceId),
    onSuccess: async (data: ApiResponse<void>, deviceId) => {
      refetchDevicePointBatch(deviceId);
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
