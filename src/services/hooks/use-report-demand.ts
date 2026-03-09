import { useMutation, useQuery } from "@tanstack/react-query";

import type { DemandDataPoint, DemandDataReportExportParams } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { reportService } from "@/services/api";

/**
 * Hook to search demand data points, auto-fetches on mount.
 * Refetch with new groupId when search button is clicked.
 * @param groupId - Optional group ID to filter points
 * @returns Query result with data, isLoading, error, refetch
 */
export const useDemandDataSearchQuery = (groupId?: string) => {
  const query = useQuery<DemandDataPoint[]>({
    queryKey: QUERY_KEYS.REPORT_DEMAND.SEARCH_DEMAND_DATA(groupId),
    queryFn: () => reportService.searchDemandDataPoints(groupId),
  });

  return {
    data: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Hook to download demand data report as a file.
 * @returns Mutation for downloading report
 */
export const useDemandDataDownloadMutation = () => {
  return useMutation({
    mutationFn: (params: DemandDataReportExportParams) =>
      reportService.downloadDemandDataReport(params),
    onSuccess: ({ blob, filename }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    onError: (error) => {
      handleError(error);
    },
  });
};
