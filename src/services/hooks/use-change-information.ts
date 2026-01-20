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
    onSuccess: (data) => {
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNT.ME });
      notification.success(data.message);
    },
  });
};
