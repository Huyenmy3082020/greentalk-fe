import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { deviceService } from "../api";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceListResponse,
  DeviceRequestDelete,
  ApiListData,
  DeviceDataBase,
  DeviceDataBaseParams,
  DeviceDataParams,
  DeviceDataResponse,
  DeviceInfo,
  DeviceSaveRequest,
  DeviceMakerListResponse,
  DeviceType,
  DeviceTypeParams,
  DeviceInfoByType,
  DeviceInfoByTypeParams,
  DeviceSettingItem,
  DeviceSettingParams,
  DeviceParent,
  DeviceParentParams,
  DeviceCtRating,
  DeviceCtRatingParams,
  DeviceSamplingTime,
  DeviceSamplingTimeParams,
  DeviceSaveResponse,
  DeviceDetailResponse,
  AppError,
} from "@/types";
// import type {  } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";

/**
 * Description: Safely extract array data from API response.
 * Handles: direct T[], wrapped { data: T[] }, and { data: { content: T[] } }.
 * @param {unknown} responseData - raw query data
 * @returns {T[]} - extracted array or empty
 */
const extractArrayData = <T>(responseData: unknown): T[] => {
  if (!responseData) return [];
  if (Array.isArray(responseData)) return responseData as T[];
  if (typeof responseData === "object" && responseData !== null && "data" in responseData) {
    const inner = (responseData as Record<string, unknown>).data;
    if (Array.isArray(inner)) return inner as T[];
    if (typeof inner === "object" && inner !== null && "content" in inner) {
      const content = (inner as Record<string, unknown>).content;
      if (Array.isArray(content)) return content as T[];
    }
  }
  return [];
};

/**
 * Description: Query hook for device list search
 * @param {DeviceFilterQuery} filter - optional filter parameters
 * @returns device list data and query states
 */
export const useDeviceListQuery = (filter?: DeviceFilterQuery) => {
  const query = useQuery<DeviceListResponse>({
    queryKey: QUERY_KEYS.DEVICE.LIST(filter),
    queryFn: () => deviceService.getListDevice(filter),
    staleTime: 0,
    retry: false,
    placeholderData: keepPreviousData,
  });

  return {
    data: query.data?.content ?? [],
    total: query.data?.total,
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Query hook for device maker list
 * @returns maker list data and query states
 */
export const useDeviceMakerListQuery = () => {
  const query = useQuery<DeviceMakerListResponse>({
    queryKey: QUERY_KEYS.DEVICE.GET_MAKER_LIST,
    queryFn: () => deviceService.getDeviceMakerList(),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
  });
  return {
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceInfoListQueryProps {
  isUpdate: boolean;
  options?: Omit<UseQueryOptions<ApiListData<DeviceInfo>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device info list (product templates)
 * @param {DeviceInfoListQueryProps} props - isUpdate + options
 * @returns device info data and query states
 */
export const useDeviceInfoListQuery = ({ isUpdate, options }: DeviceInfoListQueryProps) => {
  const query = useQuery<ApiListData<DeviceInfo>>({
    queryKey: QUERY_KEYS.DEVICE.GET_INFO_LIST(isUpdate),
    queryFn: () => deviceService.getDeviceInfoList(isUpdate),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    ...options,
  });

  return {
    query,
    data: query?.data?.content ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceDataListQueryProps {
  params: DeviceDataParams;
  options?: Omit<UseQueryOptions<DeviceDataResponse>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device data list
 * @param {DeviceDataListQueryProps} props - params + options
 * @returns device data and statuses
 */
export const useDeviceDataListQuery = ({ params, options }: DeviceDataListQueryProps) => {
  const query = useQuery<DeviceDataResponse>({
    queryKey: QUERY_KEYS.DEVICE.GET_DATA_LIST(params),
    queryFn: () => deviceService.getDeviceDataList(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    ...options,
  });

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
  options?: Omit<UseQueryOptions<DeviceDataBase>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device data base list
 * @param {DeviceDataBaseListQueryProps} props - params + options
 * @returns data base info
 */
export const useDeviceDataBaseListQuery = ({ params, options }: DeviceDataBaseListQueryProps) => {
  const query = useQuery<DeviceDataBase>({
    queryKey: QUERY_KEYS.DEVICE.GET_DATA_BASE_LIST(params),
    queryFn: () => deviceService.getDeviceDataBaseList(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceTypeListQueryProps {
  params: DeviceTypeParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceType[]>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device type list by maker
 * @param {DeviceTypeListQueryProps} props - { params: { dmid }, options }
 * @returns device types data and query states
 */
export const useDeviceTypeListQuery = ({ params, options }: DeviceTypeListQueryProps) => {
  const query = useQuery<ApiResponse<DeviceType[]>>({
    queryKey: QUERY_KEYS.DEVICE.GET_DEVICE_TYPE(params),
    queryFn: () => deviceService.getDeviceTypeList(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.dmid > 0,
    ...options,
  });

  return {
    data: extractArrayData<DeviceType>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceInfoByTypeQueryProps {
  params: DeviceInfoByTypeParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceInfoByType[]>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device info by type (product list for a device type)
 * @param {DeviceInfoByTypeQueryProps} props - { params: { dtid }, options }
 * @returns device info by type data
 */
export const useDeviceInfoByTypeQuery = ({ params, options }: DeviceInfoByTypeQueryProps) => {
  const query = useQuery<ApiResponse<DeviceInfoByType[]>>({
    queryKey: QUERY_KEYS.DEVICE.GET_DEVICE_INFO_BY_TYPE(params),
    queryFn: () => deviceService.getDeviceInfoByType(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.dtid > 0,
    ...options,
  });

  return {
    data: extractArrayData<DeviceInfoByType>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceSettingQueryProps {
  params: DeviceSettingParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceSettingItem[]>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for device setting items (dynamic properties)
 * @param {DeviceSettingQueryProps} props - { params: { diid }, options }
 * @returns setting items data
 */
export const useDeviceSettingQuery = ({ params, options }: DeviceSettingQueryProps) => {
  const query = useQuery<ApiResponse<DeviceSettingItem[]>>({
    queryKey: QUERY_KEYS.DEVICE.GET_DEVICE_SETTING(params),
    queryFn: () => deviceService.getDeviceSetting(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.diid > 0,
    ...options,
  });

  return {
    data: extractArrayData<DeviceSettingItem>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceParentQueryProps {
  params: DeviceParentParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceParent[]>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for parent device list
 * @param {DeviceParentQueryProps} props - { params: { diid }, options }
 * @returns parent devices data
 */
export const useDeviceParentListQuery = ({ params, options }: DeviceParentQueryProps) => {
  const query = useQuery<ApiResponse<DeviceParent[]>>({
    queryKey: QUERY_KEYS.DEVICE.GET_PARENT_DEVICES(params),
    queryFn: () => deviceService.getParentDevices(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.diid > 0,
    ...options,
  });

  return {
    data: extractArrayData<DeviceParent>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceCtRatingQueryProps {
  params: DeviceCtRatingParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceCtRating[]>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for CT rating list
 * @param {DeviceCtRatingQueryProps} props - { params: { diid }, options }
 * @returns ct rating data
 */
export const useDeviceCtRatingQuery = ({ params, options }: DeviceCtRatingQueryProps) => {
  const query = useQuery<ApiResponse<DeviceCtRating[]>>({
    queryKey: QUERY_KEYS.DEVICE.GET_CT_RATING(params),
    queryFn: () => deviceService.getCtRating(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.diid > 0,
    ...options,
  });

  return {
    data: extractArrayData<DeviceCtRating>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

interface DeviceSamplingTimeQueryProps {
  params: DeviceSamplingTimeParams;
  options?: Omit<UseQueryOptions<ApiResponse<DeviceSamplingTime>>, "queryKey" | "queryFn">;
}

/**
 * Description: Query hook for sampling time configuration
 * @param {DeviceSamplingTimeQueryProps} props - { params: { diid }, options }
 * @returns sampling time data
 */
export const useDeviceSamplingTimeQuery = ({ params, options }: DeviceSamplingTimeQueryProps) => {
  const query = useQuery<ApiResponse<DeviceSamplingTime>>({
    queryKey: QUERY_KEYS.DEVICE.GET_SAMPLING_TIME(params),
    queryFn: () => deviceService.getSamplingTime(params),
    staleTime: 0,
    refetchOnMount: true,
    retry: false,
    enabled: params.diid > 0,
    ...options,
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Query hook for getting device detail information by deviceId
 * @param {string} deviceId - Device identifier
 * @returns device detail data
 */
export const useDeviceDetailQuery = (deviceId: string) => {
  const query = useQuery<ApiResponse<DeviceDetailResponse>>({
    queryKey: QUERY_KEYS.DEVICE.GET_DETAIL_DEVICE(deviceId),
    queryFn: () => deviceService.getDetailDevice(deviceId),
    staleTime: 0,
    retry: false,
    enabled: deviceId !== null && deviceId !== undefined && String(deviceId).trim() !== "",
  });

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Mutation hooks for device CRUD operations (save + delete)
 * @returns mutation functions and states
 */
export const useDeviceMutations = () => {
  const queryClient = useQueryClient();

  const invalidateDeviceList = async () => {
    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DEVICE.LIST(),
      exact: false,
    });
  };
  const invalidateDeviceDetail = async (deviceId?: number | null) => {
    if (!deviceId) return;

    await queryClient.invalidateQueries({
      queryKey: QUERY_KEYS.DEVICE.GET_DETAIL_DEVICE(String(deviceId)),
    });
  };

  /** SAVE create */
  const saveMutation = useMutation({
    mutationFn: (payload: DeviceSaveRequest) => deviceService.saveDevice(payload),
    onSuccess: async (data: ApiResponse<DeviceSaveResponse>) => {
      await invalidateDeviceList();
      notification.success(data.message);
    },
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  /** SAVE update */
  const updateMutation = useMutation({
    mutationFn: (payload: DeviceSaveRequest) => deviceService.updateDevice(payload),

    onSuccess: async (data: ApiResponse<DeviceSaveResponse>, variables: DeviceSaveRequest) => {
      await invalidateDeviceList();
      await invalidateDeviceDetail(variables?.deviceId);
      notification.success(data.message);
    },

    onError: (error) => {
      handleError(error);
    },
  });

  /** DELETE */
  const deleteMutation = useMutation({
    mutationFn: (dto: DeviceRequestDelete[]) => deviceService.deleteDevice(dto),
    onSuccess: async (data: ApiResponse<void>) => {
      await invalidateDeviceList();
      notification.success(data.message);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  return {
    /** Save device (create if deviceId=0, update if deviceId>0) */
    save: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    saveError: saveMutation.error,

    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,

    /** Delete device */
    remove: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error,

    /** Any mutation in progress */
    isMutating: saveMutation.isPending || deleteMutation.isPending,
  };
};
