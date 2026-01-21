import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deviceService } from "../api";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceListResponse,
  DeviceMakerListResponse,
  DeviceRequestDelete,
  UpsertDevice,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { notification } from "@/lib/notification";

interface UpdateDeviceVariables {
  deviceId: string;
  payload: UpsertDevice;
}
export const useDeviceListQuery = (filter?: DeviceFilterQuery) => {
  const query = useQuery<DeviceListResponse>({
    queryKey: QUERY_KEYS.DEVICE.LIST(filter),
    queryFn: () => deviceService.getListDevice(filter),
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
};

export const useDeviceMakerListQuery = () => {
  const query = useQuery<DeviceMakerListResponse>({
    queryKey: QUERY_KEYS.DEVICE.MAKER_LIST,
    queryFn: () => deviceService.getListDeviceMaker(),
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
};
export const useDeviceMutations = () => {
  const queryClient = useQueryClient();

  const invalidateDeviceList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DEVICE.LIST(),
      exact: false,
    });
  };

  // CREATE
  const createMutation = useMutation({
    mutationFn: (payload: UpsertDevice) => deviceService.createDevice(payload),
    onSuccess: invalidateDeviceList,
  });

  // UPDATE
  const updateMutation = useMutation({
    mutationFn: ({ deviceId, payload }: UpdateDeviceVariables) =>
      deviceService.updateDevice(deviceId, payload),
    onSuccess: async () => {
      await invalidateDeviceList();
    },
  });

  // DELETE ONE
  const deleteMutation = useMutation({
    mutationFn: (dto: DeviceRequestDelete[]) => deviceService.deleteDevice(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateDeviceList();
      notification.success(data.message);
    },
  });

  return {
    // Create
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createError: createMutation.error,

    // Update
    update: (deviceId: string, payload: UpsertDevice) =>
      updateMutation.mutateAsync({ deviceId, payload }),
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    // Delete
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    //
    isMutating: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
  };
};
