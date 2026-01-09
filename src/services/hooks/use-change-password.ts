import { useMutation } from "@tanstack/react-query";

import { accountService } from "../api";

import type { ApiResponse, ChangePasswordRequest } from "@/types";
import type { AxiosError } from "axios";

import { notification } from "@/lib/notification";

export const useChangePassword = () => {
  return useMutation<ApiResponse<null>, AxiosError<ApiResponse<null>>, ChangePasswordRequest>({
    mutationFn: (payload: ChangePasswordRequest) => accountService.updatePassword(payload),
    onSuccess: ({ message }) => {
      notification.success(message);
    },
    onError: (error) => {
      const backendMessage = (error.response?.data as ApiResponse<null>)?.message || error.message;
      notification.error(backendMessage);
    },
  });
};
