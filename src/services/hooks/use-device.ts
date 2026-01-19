import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { deviceService } from "../api";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceListResponse,
  DeviceRequestDelete,
  ApiListData,
  DeviceData,
  DeviceDataBase,
  DeviceDataBaseParams,
  DeviceDataParams,
  DeviceDataResponse,
  DeviceInfo,
  DeviceMaker,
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
  const query = useQuery<DeviceMaker[]>({
    queryKey: QUERY_KEYS.DEVICE.GET_MAKER_LIST,
    queryFn: () => deviceService.getDeviceMakerList(),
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

interface DeviceInfoListQueryProps {
  isUpdate: boolean;
  onSuccess?: (data: DeviceInfo[]) => void;
}
export const useDeviceInfoListQuery = ({ isUpdate, onSuccess }: DeviceInfoListQueryProps) => {
  const query = useQuery<ApiListData<DeviceInfo>>({
    queryKey: QUERY_KEYS.DEVICE.GET_INFO_LIST(isUpdate),
    queryFn: () => deviceService.getDeviceInfoList(isUpdate),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  React.useEffect(() => {
    if (query.data?.content && query.data?.content?.length > 0) {
      onSuccess?.(query.data?.content);
    }
  }, [query.data, onSuccess]);

  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceDataListQueryProps {
  params: DeviceDataParams;
  onSuccess?: (data: DeviceData[]) => void;
}
export const useDeviceDataListQuery = (
  { params, onSuccess }: DeviceDataListQueryProps,
  options?: Omit<UseQueryOptions<DeviceDataResponse>, "queryKey" | "queryFn">,
) => {
  const query = useQuery<DeviceDataResponse>({
    queryKey: QUERY_KEYS.DEVICE.GET_DATA_LIST(params),
    queryFn: () => deviceService.getDeviceDataList(params),
    staleTime: 5 * 60 * 1000,
    retry: false,
    ...options,
  });

  React.useEffect(() => {
    if (query.data?.deviceData && query.data?.deviceData?.length > 0) {
      onSuccess?.(query.data?.deviceData);
    }
  }, [query.data, onSuccess]);

  return {
    data: query.data?.deviceData ?? [],
    status: query.data?.status ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceDataBaseListQueryProps {
  params: DeviceDataBaseParams;
  onSuccess?: (data: DeviceDataBase) => void;
  options?: Omit<UseQueryOptions<DeviceDataBase>, "queryKey" | "queryFn">;
}
export const useDeviceDataBaseListQuery = ({
  params,
  onSuccess,
  options,
}: DeviceDataBaseListQueryProps) => {
  const query = useQuery<DeviceDataBase>({
    queryKey: QUERY_KEYS.DEVICE.GET_DATA_BASE_LIST(params),
    queryFn: () => deviceService.getDeviceDataBaseList(params),
    staleTime: 5 * 60 * 1000,
    retry: false,
    ...options,
  });

  React.useEffect(() => {
    if (query.data) {
      onSuccess?.(query.data);
    }
  }, [query.data, onSuccess]);

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Device mutations
 */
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
