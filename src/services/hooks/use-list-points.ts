import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import type {
  AppError,
  PointListQueryParams,
  PointControlIndividualRequest,
  PointUpdateControlIndividualRequest,
  PointDetailQueryParams,
  PointDetailResponse,
  PointSelectSurvicesQuery,
  PointControlIndividual,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { listService } from "@/services/api";

export function useListPointsQuery(filter: PointListQueryParams) {
  const query = useQuery({
    queryKey: QUERY_KEYS.LIST.POINTS(filter),
    queryFn: () => listService.getPoints(filter),
    staleTime: 30_000,
  });
  return {
    data: query.data?.content ?? [],
    isLoading: query.isLoading || query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
export function useListControlIndividualQuery(query: PointControlIndividualRequest) {
  const result = useQuery({
    queryKey: QUERY_KEYS.LIST.CONTROL_INDIVIDUAL(query),
    queryFn: () => listService.getControlInvidual(query),
    staleTime: 30_000,
    throwOnError: (error: AppError) => {
      handleError(error, true);
      return true;
    },
  });
  return {
    data: result.data,
    isLoading: result.isLoading || result.isFetching,
    isError: result.isError,
    error: result.error,
    refetch: result.refetch,
  };
}
export function useListAlertDetailQuery(query: PointSelectSurvicesQuery) {
  const result = useQuery({
    queryKey: QUERY_KEYS.LIST.ALERT_DETAIL(query),
    queryFn: () => listService.getAlertDetail(query),
    staleTime: 30_000,
  });
  return {
    data: result.data,
    isLoading: result.isLoading || result.isFetching,
    isError: result.isError,
    error: result.error,
    refetch: result.refetch,
  };
}

export const useListControlIndividualMutations = () => {
  const [messageError, setMessageError] = useState<string | undefined>();

  const updateMutation = useMutation({
    mutationFn: (payload: PointUpdateControlIndividualRequest) =>
      listService.updateControlInvidual(payload),
    onError: (error: AppError) => {
      const appError = handleError(error, false);
      setMessageError(appError?.message);
    },
  });

  return {
    update: updateMutation.mutateAsync,
    dataSuccess: updateMutation.data,
    isSuccess: updateMutation.isSuccess,
    isError: updateMutation.isError,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error?.message,
    messageError,
  };
};
/**
 * @description Fetch point detail information by pointId
 * @param pointId - The target point ID
 * @returns Query result including data, loading state, error state and refetch function
 */
export const usePointListDetailQuery = ({ pointId }: PointDetailQueryParams) => {
  const listQuery = useQuery<PointDetailResponse>({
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
export function useControlIndividualMutation() {
  return useMutation<PointControlIndividual, AppError, PointControlIndividualRequest>({
    mutationFn: (query) => listService.getControlInvidual(query),
    onError: (error) => {
      handleError(error, true);
    },
  });
}
