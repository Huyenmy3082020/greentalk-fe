import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { functionService } from "../api";

import type {
  ApiListData,
  FunctionType,
  FunctionTypeParams,
  FunctionVariables,
  FunctionVariablesParams,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface FunctionTypeListQueryProps {
  params: FunctionTypeParams;
  onSuccess?: (data: FunctionType[]) => void;
  options?: Omit<UseQueryOptions<FunctionType[]>, "queryKey" | "queryFn">;
}
export const useFunctionTypeListQuery = ({
  params,
  onSuccess,
  options,
}: FunctionTypeListQueryProps) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.FUNCTION_TYPE.GET_LIST(params),
    queryFn: () => functionService.getFunctionTypeList(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
    ...options,
  });
  React.useEffect(() => {
    if (data && data?.length > 0) {
      onSuccess?.(data);
    }
  }, [data, onSuccess]);
  return { data: data ?? [], isLoading, isError, error, refetch };
};

/**
 * Get function variables list
 * @param params - Function variables parameters
 * @param options - Query options
 * @returns Function variables list
 */
interface FunctionVariablesListQueryProps {
  params: FunctionVariablesParams;
  options?: Omit<UseQueryOptions<ApiListData<FunctionVariables>>, "queryKey" | "queryFn">;
}
export const useFunctionVariablesListQuery = ({
  params,
  options,
}: FunctionVariablesListQueryProps) => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.FUNCTION_TYPE.GET_VARIABLES_LIST(params),
    queryFn: () => functionService.getFunctionVariablesList(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
    ...options,
  });
  return { data: data?.content ?? [], isLoading, isError, error, refetch };
};
