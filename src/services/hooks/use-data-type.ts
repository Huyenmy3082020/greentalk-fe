import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { dataTypeService } from "../api";

import type { DataType } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface DataTypeQueryProps {
  onSuccess?: (data: DataType[]) => void;
  options?: Omit<UseQueryOptions<DataType[]>, "queryKey" | "queryFn">;
}
export const useDataTypeQuery = ({ onSuccess, options }: DataTypeQueryProps) => {
  const listQuery = useQuery<DataType[]>({
    queryKey: QUERY_KEYS.DATA_TYPE.GET_LIST,
    queryFn: () => dataTypeService.getDataTypeList(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
    ...options,
  });

  React.useEffect(() => {
    if (listQuery.data && listQuery.data?.length > 0) {
      onSuccess?.(listQuery.data);
    }
  }, [listQuery.data, onSuccess]);
  return {
    data: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
