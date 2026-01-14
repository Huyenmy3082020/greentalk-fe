import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deviceService } from "../api";

import type { DeviceList, UpsertDevice } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface UpdateDeviceVariables {
  deviceId: string;
  payload: UpsertDevice;
}
export const useDeviceListQuery = () => {
  const query = useQuery<DeviceList[]>({
    queryKey: QUERY_KEYS.DEVICE.LIST,
    queryFn: () => deviceService.getListDevice(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useDeviceMutations = () => {
  const queryClient = useQueryClient();

  const invalidateDeviceList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DEVICE.LIST,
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
    onSuccess: invalidateDeviceList,
  });

  // DELETE ONE
  const deleteMutation = useMutation({
    mutationFn: (deviceId: string) => deviceService.deleteDevice(deviceId),
    onSuccess: invalidateDeviceList,
  });

  // DELETE MANY
  const deleteManyMutation = useMutation({
    mutationFn: async (deviceIds: string[]) => {
      await Promise.allSettled(deviceIds.map((id) => deviceService.deleteDevice(id)));
    },
    onSuccess: invalidateDeviceList,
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

    // Delete many
    removeMany: deleteManyMutation.mutateAsync,
    isDeletingMany: deleteManyMutation.isPending,
    deleteManyError: deleteManyMutation.error,

    //
    isMutating:
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      deleteManyMutation.isPending,
  };
};
