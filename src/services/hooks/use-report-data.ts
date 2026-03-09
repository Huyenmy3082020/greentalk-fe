import { useMutation, useQuery } from "@tanstack/react-query";

import { ReportDataService } from "../api";

import type {
  MinDateExportRawDataQueryParams,
  RawDataDownloadParams,
  RawDataReportListPage,
  RawDataReportQueryParams,
} from "@/types/raw-report.type";

import { QUERY_KEYS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";

export function useRawDataReportQuery(params: RawDataReportQueryParams) {
  const query = useQuery<RawDataReportListPage[]>({
    queryKey: QUERY_KEYS.RAW_DATA_REPORT.GET_LIST(params),
    queryFn: () => ReportDataService.getRawDataReportList(params),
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

export const useReportMutations = () => {
  const downloadRawReportMutation = useMutation({
    mutationFn: (filter: RawDataDownloadParams) => ReportDataService.downloadRawReportData(filter),
    onError: (error: any) => {
      if (error?.response?.data instanceof ArrayBuffer) {
        error.response.data = JSON.parse(new TextDecoder().decode(error.response.data));
      }
      handleError(error);
    },
  });

  return {
    downloadRawReportMutation: downloadRawReportMutation.mutateAsync,
  };
};

export function useMinDateExportRawDataQuery(
  params: MinDateExportRawDataQueryParams,
  enabled: boolean,
) {
  const query = useQuery<string>({
    queryKey: QUERY_KEYS.RAW_DATA_REPORT.GET_MIN_DATE(params),
    queryFn: () => ReportDataService.getMinDateExportRawData(params),
    refetchOnMount: "always",
    staleTime: 0,
    enabled: enabled,
  });

  return {
    data: query?.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
