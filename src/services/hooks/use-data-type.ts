import { useQuery } from "@tanstack/react-query";

import { dataTypeService } from "../api";

import type { DataType } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export const useDataTypeQuery = () => {
  const listQuery = useQuery<DataType[]>({
    queryKey: QUERY_KEYS.DATA_TYPE.GET_LIST,
    queryFn: () => dataTypeService.getDataTypeList(),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
  });
  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
