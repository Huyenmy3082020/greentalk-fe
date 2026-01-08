import { useMutation, useQueryClient } from "@tanstack/react-query";

import { accountService } from "../api";

import { QUERY_KEYS } from "@/lib/configs";
import { notification } from "@/lib/notification";

interface UpdateInformationParams {
  username: string;
  menuItemId: number;
}

export const useChangeInformation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ username, menuItemId }: UpdateInformationParams) =>
      accountService.updateInformation(username, menuItemId),
    onSuccess: () => {
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNT.ME });
      notification.success("情報を更新しました"); // "Information updated successfully"
    },
    onError: (error: Error) => {
      notification.error("情報の更新に失敗しました", {
        description: error.message,
      });
    },
  });
};
