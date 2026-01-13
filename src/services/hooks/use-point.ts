import { useQuery } from "@tanstack/react-query";

import { pointService } from "../api/point.service";

import { QUERY_KEYS } from "@/lib/configs";

export const usePointTypeQuery = () => {
  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.POINT.GET_POINT_TYPE_LIST,
    queryFn: () => pointService.getPointTypeList(),
  });
  return {
    data,
    isLoading,
  };
};
