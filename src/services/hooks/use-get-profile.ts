import { useQuery } from "@tanstack/react-query";

import { accountService } from "../api";

import { QUERY_KEYS } from "@/lib/configs";

export const useGetProfile = () => {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.ACCOUNT.ME,
    queryFn: () => accountService.getProfile(),
    retry: false,
  });

  return {
    data,
    isLoading,
  };
};
