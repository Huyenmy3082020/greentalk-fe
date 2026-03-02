import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { managementGraphService } from "../api";

import type {
  MGRealTimeGroupInfo,
  MGRealtimeGraphInfoQueryParams,
  MGRealtimeGraphInfoResponse,
  MGRealTimeViewType,
} from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

type UseManagementGraphRealtimeQueryProps = {
  view: MGRealTimeViewType;
  queryParams: MGRealtimeGraphInfoQueryParams;
  queryKeyMeta?: Readonly<Record<string, unknown>>;
  options?: Omit<UseQueryOptions<MGRealtimeGraphInfoResponse>, "queryKey" | "queryFn">;
};

export const useManagementRealtimeQuery = ({
  view,
  queryParams,
  queryKeyMeta,
  options,
}: UseManagementGraphRealtimeQueryProps) => {
  const hasPointIds = (queryParams?.pointIds?.length ?? 0) > 0;
  const hasGroupId =
    typeof queryParams.groupId === "number" && Number.isFinite(queryParams.groupId);
  const query = useQuery<MGRealtimeGraphInfoResponse>({
    queryKey: QUERY_KEYS.MANAGEMENT_GRAPH.GET_REALTIME_INFO(queryParams, view, queryKeyMeta),
    queryFn: () => managementGraphService.getManagementGraphInfo(queryParams),
    enabled: hasPointIds || hasGroupId,
    staleTime: 0,
    ...options,
  });

  return {
    data: query.data,
    // `isPending` can stay true forever when `enabled=false`, so avoid using it as loading signal.
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

export const useManagementGroupInfoQuery = () => {
  return useQuery<MGRealTimeGroupInfo[]>({
    queryKey: QUERY_KEYS.MANAGEMENT_GRAPH.GET_GROUP_INFO,
    queryFn: () => managementGraphService.getManagementGroupInfo(),
  });
};
