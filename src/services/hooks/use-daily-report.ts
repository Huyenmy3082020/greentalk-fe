import { useQuery } from "@tanstack/react-query";

import { ReportDataService } from "../api";

import type { DailyReportListPage, DailyReportQueryParams } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

export function useDailyReportQuery(params: DailyReportQueryParams) {
  const query = useQuery<DailyReportListPage[]>({
    queryKey: QUERY_KEYS.DAILY_REPORT.GET_LIST(params),
    queryFn: () => ReportDataService.getDailyReportList(params),
    refetchOnMount: "always",
    staleTime: 0,
  });

  return {
    data: query?.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
