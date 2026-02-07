import { useMutation, useQuery } from "@tanstack/react-query";

import type {
  AppError,
  FilterPoint,
  PointControlIndividualRequest,
  PointUpdateControlIndividualRequest,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs/query-keys";
import { handleError } from "@/lib/error-handler";
import { listService } from "@/services/api";

export function useListPointsQuery(filter: FilterPoint) {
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

export const useListControlIndividualMutations = () => {
  const updateMutation = useMutation({
    mutationFn: (payload: PointUpdateControlIndividualRequest) =>
      listService.updateControlInvidual(payload),
    onError: (error: AppError) => {
      handleError(error, true);
    },
  });

  return {
    update: updateMutation.mutateAsync,
    dataSuccess: updateMutation.data,
    isSuccess: updateMutation.isSuccess,
    isError: updateMutation.isError,
    isUpdating: updateMutation.isPending,
    updateError: updateMutation.error,
  };
};
