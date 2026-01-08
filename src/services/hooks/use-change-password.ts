import { useMutation } from "@tanstack/react-query";

import { accountService } from "../api";

import { notification } from "@/lib/notification";

interface UpdatePasswordParams {
  password: string;
}

export const useChangePassword = () => {
  return useMutation({
    mutationFn: ({ password }: UpdatePasswordParams) => accountService.updatePassword(password),
    onSuccess: () => {
      notification.success("パスワードを変更しました"); // "Password changed successfully"
    },
    onError: (error: Error) => {
      notification.error("パスワードの変更に失敗しました", {
        description: error.message,
      });
    },
  });
};
