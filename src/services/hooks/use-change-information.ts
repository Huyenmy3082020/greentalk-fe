import { useMutation, useQueryClient } from "@tanstack/react-query";

import { accountService } from "../api";

import type { ApiResponse, Profile } from "@/types";
import type { AxiosError } from "axios";

import { QUERY_KEYS } from "@/lib/configs";
import { notification } from "@/lib/notification";

interface UpdateInformationParams {
  username: string;
  menuItemId: number;
}

export const useChangeInformation = () => {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Profile>, AxiosError<ApiResponse<null>>, UpdateInformationParams>({
    mutationFn: ({ username, menuItemId }: UpdateInformationParams) =>
      accountService.updateInformation(username, menuItemId),
    onSuccess: (data) => {
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNT.ME });
      notification.success(data.message);
    },
    onError: (error) => {
      const message = error.response?.data?.message || error.message || "Update failed";
      notification.error(message);
    },
  });
};
