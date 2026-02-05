import { useQueries, useQuery, type UseQueryOptions } from "@tanstack/react-query";
import React from "react";

import { listService } from "../api";
import { pointService } from "../api/point.service";

import type {
  AnalogPoint,
  ApiListData,
  FunctionVariables,
  PointDetail,
  PointInfoProperties,
  PointListDetailQueryProps,
  PointType,
  PulsePoint,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

interface Props {
  onSuccess?: (data: PointType[]) => void;
  options?: Omit<UseQueryOptions<PointType[]>, "queryKey" | "queryFn">;
}
export const usePointTypeListQuery = ({ onSuccess, options }: Props) => {
  const listQuery = useQuery<PointType[]>({
    queryKey: QUERY_KEYS.POINT.GET_POINT_TYPE_LIST,
    queryFn: () => pointService.getPointTypeList(),
    staleTime: 5 * 60 * 1000, // 5 minutes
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

interface PulsePointListQueryProps {
  options?: Omit<UseQueryOptions<ApiListData<PulsePoint>>, "queryKey" | "queryFn">;
}
export const usePulsePointListQuery = ({ options }: PulsePointListQueryProps) => {
  const listQuery = useQuery<ApiListData<PulsePoint>>({
    queryKey: QUERY_KEYS.POINT.GET_PULSE_POINT_PROPERTIES,
    queryFn: () => pointService.getPulsePointProperties(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });

  return {
    data: listQuery.data?.content ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

interface AnalogPointListQueryProps {
  onSuccess?: (data: AnalogPoint[]) => void;
  options?: Omit<UseQueryOptions<ApiListData<AnalogPoint>>, "queryKey" | "queryFn">;
}
export const useAnalogPointListQuery = ({ onSuccess, options }: AnalogPointListQueryProps) => {
  const listQuery = useQuery<ApiListData<AnalogPoint>>({
    queryKey: QUERY_KEYS.POINT.GET_ANALOG_POINT_PROPERTIES,
    queryFn: () => pointService.getAnalogPointProperties(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });

  React.useEffect(() => {
    if (listQuery.data && listQuery.data?.content && listQuery.data?.content?.length > 0) {
      onSuccess?.(listQuery.data?.content ?? []);
    }
  }, [listQuery.data, onSuccess]);

  return {
    data: listQuery.data?.content ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

interface PointPropertiesListQueryProps {
  dataTypeNumber: number;
  onSuccess?: (data: PointInfoProperties[]) => void;
  options?: Omit<UseQueryOptions<ApiListData<PointInfoProperties>>, "queryKey" | "queryFn">;
}
export const usePointPropertiesListQuery = ({
  dataTypeNumber,
  onSuccess,
  options,
}: PointPropertiesListQueryProps) => {
  const listQuery = useQuery<ApiListData<PointInfoProperties>>({
    queryKey: QUERY_KEYS.POINT.GET_POINT_PROPERTIES(dataTypeNumber),
    queryFn: () =>
      pointService.getPointProperties({
        dataTypeNumber,
      }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });

  React.useEffect(() => {
    if (listQuery.data && listQuery.data?.content && listQuery.data?.content?.length > 0) {
      onSuccess?.(listQuery.data?.content ?? []);
    }
  }, [listQuery.data, onSuccess]);

  return {
    data: listQuery.data?.content ?? [],
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};

/**
 * @description Get the point properties query for use useQueries
 * @param dataTypeNumber - The data type number
 * @param functionVariableNumber - The function variable number
 * @returns The point properties query
 */
export const getPointPropertiesQuery = (
  dataTypeNumber: number,
  functionVariableNumber: number,
) => ({
  queryKey: QUERY_KEYS.POINT.GET_POINT_PROPERTIES(dataTypeNumber, functionVariableNumber),
  queryFn: () => pointService.getPointProperties({ dataTypeNumber }),
  staleTime: 5 * 60 * 1000,
});

type UsePointPropertiesListQueriesProps = {
  functionVariablesList: FunctionVariables[];
  options?: Omit<UseQueryOptions<ApiListData<PointInfoProperties>>, "queryKey" | "queryFn">;
};

/**
 * @description Get the point properties list queries for use useQueries
 * @param dataTypeNumber - The data type number
 * @param functionVariablesList - The function variables list
 * @param enabled - The enabled flag
 * @returns
 */
export const usePointPropertiesListQueries = ({
  functionVariablesList,
  options,
}: UsePointPropertiesListQueriesProps) => {
  const queries = useQueries({
    queries: functionVariablesList.map((fv) => ({
      ...getPointPropertiesQuery(fv.dataTypeNumber, fv.functionVariableNumber),
      ...options,
      select: (res: ApiListData<PointInfoProperties>) => res?.content ?? [],
    })),
  });

  return queries.map((q) => ({
    data: q.data ?? [],
    isLoading: q.isLoading,
    isError: q.isError,
    error: q.error,
  }));
};
/**
 * @description Fetch point detail information by pointId
 * @param pointId - The target point ID
 * @returns Query result including data, loading state, error state and refetch function
 */
export const usePointListDetailQuery = ({ pointId }: PointListDetailQueryProps) => {
  const listQuery = useQuery<PointDetail>({
    queryKey: QUERY_KEYS.POINT.GET_POINT_DETAIL(pointId),
    queryFn: () => listService.getPointDetail(pointId),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: listQuery.data,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    error: listQuery.error,
    refetch: listQuery.refetch,
  };
};
