import { useQuery } from "@tanstack/react-query";

import { deviceBatchService } from "../api/device-batch.service";

import type { DevicePointBatchData } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

/**
 * Description: Query hook for device point batch edit initial data
 * @param {string} deviceId - Device identifier
 * @returns point batch data and query states
 */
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
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Description: Mutation hooks for device point batch register + delete-all
 * @returns register and deleteAll mutation functions and states
 */
// export const useDevicePointBatchMutations = () => {
//   const queryClient = useQueryClient();

//   const registerMutation = useMutation({
//     mutationFn: (payload: DevicePointBatchRegisterRequest) =>
//       deviceService.registerDevicePointBatch(payload),
//     onSuccess: async (data: ApiResponse<void>, variables) => {
//       await queryClient.invalidateQueries({
//         queryKey: QUERY_KEYS.DEVICE.GET_POINT_BATCH(variables.deviceId),
//         exact: false,
//       });
//       notification.success(data.message);
//     },
//     onError: (error) => {
//       handleError(error);
//     },
//   });

//   const deleteAllMutation = useMutation({
//     mutationFn: (deviceId: string) => deviceService.deleteAllDevicePoints(deviceId),
//     onSuccess: async (data: ApiResponse<void>) => {
//       notification.success(data.message);
//     },
//     onError: (error) => {
//       handleError(error);
//     },
//   });

//   return {
//     register: registerMutation.mutateAsync,
//     isRegistering: registerMutation.isPending,

//     deleteAll: deleteAllMutation.mutateAsync,
//     isDeletingAll: deleteAllMutation.isPending,

//     isMutating: registerMutation.isPending || deleteAllMutation.isPending,
//   };
// };
