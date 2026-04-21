import React from "react";
import { useTranslation } from "react-i18next";

import { QUERY_KEYS } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import { queryClient } from "@/providers/query-client";
import { usePointGroupQuery } from "@/services/hooks/use-point-group";
import {
  useDemandDataDownloadMutation,
  useDemandDataSearchQuery,
} from "@/services/hooks/use-report-demand";
import { FileFormatValue, ReportTypeValue, type FileFormat, type ReportType } from "@/types";

/**
 * Description: Custom hook that encapsulates all state and logic for the demand data report page.
 * Manages group search, point selection, export configuration, and download flow.
 * @returns All state values and handlers needed by child organisms
 */
export const useDemandDataReport = () => {
  const { t } = useTranslation("demand-data-report");

  const { data: pointGroups } = usePointGroupQuery();

  const [selectedGroupId, setSelectedGroupId] = React.useState<string>("");

  const [searchedGroupId, setSearchedGroupId] = React.useState<string>("");

  const { data: searchData, isLoading: isSearching } = useDemandDataSearchQuery(
    searchedGroupId || undefined,
  );

  const [selectedPointIds, setSelectedPointIds] = React.useState<string[]>([]);

  const [startDate, setStartDate] = React.useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = React.useState<Date | undefined>(new Date());
  const [fileFormat, setFileFormat] = React.useState<FileFormat>(FileFormatValue.PDF);
  const [reportTypes, setReportTypes] = React.useState<ReportType[]>([]);

  const downloadMutation = useDemandDataDownloadMutation();

  /**
   * Description: Triggers API refetch based on selected group.
   * @returns {void}
   */
  const handleSearch = React.useCallback(async () => {
    setSearchedGroupId(selectedGroupId);

    if (!selectedGroupId || searchedGroupId === selectedGroupId) {
      await queryClient.refetchQueries({
        queryKey: QUERY_KEYS.REPORT_DEMAND.SEARCH_DEMAND_DATA(selectedGroupId),
      });
    }
  }, [selectedGroupId, queryClient, searchedGroupId]);

  /**
   * Description: Handles group selection change and resets search when cleared.
   * @param {string} value - The new group ID value
   * @returns {void}
   */
  const handleGroupChange = React.useCallback((value: string) => {
    setSelectedGroupId(value);
    if (!value) {
      setSearchedGroupId("");
    }
  }, []);

  /**
   * Description: Validates selection and triggers report download.
   * @returns {void}
   */
  const handleDownload = React.useCallback(() => {
    if (selectedPointIds.length === 0) {
      notification.warning(t("validation.selectPoints"));
      return;
    }
    if (reportTypes.length === 0) {
      notification.warning(t("validation.selectReportType"));
      return;
    }

    if (!startDate || !endDate) return;

    let result = 0;
    const start = new Date(startDate).setHours(0, 0, 0, 0);
    const end = new Date(endDate).setHours(23, 59, 59, 999);
    const dateDiff = end - start;
    const dataMaxNumber = 1000;

    reportTypes.forEach((type) => {
      switch (type) {
        case ReportTypeValue.DAILY:
          result += selectedPointIds.length * (dateDiff / 86400000 + 1);
          break;
        case ReportTypeValue.WEEKLY:
          result += selectedPointIds.length * (dateDiff / 604800000 + 1);
          break;
        case ReportTypeValue.MONTHLY:
          result += selectedPointIds.length * (dateDiff / 2592000000 + 1);
          break;
        case ReportTypeValue.YEARLY:
          result += selectedPointIds.length * (dateDiff / 31104000000 + 1);
          break;
        default:
          break;
      }
    });

    if (result > dataMaxNumber) {
      notification.warning(t("validation.dataOver"));
      return;
    }

    downloadMutation.mutate({
      pointIdList: selectedPointIds,
      dateFrom: formatDateTime(
        new Date(new Date(startDate).setHours(0, 0, 0, 0)),
        "DISPLAY_WITH_TIME",
      ),
      dateTo: formatDateTime(
        new Date(new Date(endDate).setHours(23, 59, 59, 999)),
        "DISPLAY_WITH_TIME",
      ),
      exportType: fileFormat,
      reportTypeList: reportTypes,
    });
  }, [selectedPointIds, startDate, endDate, fileFormat, reportTypes, downloadMutation, t]);

  return {
    /** Search section */
    pointGroups,
    selectedGroupId,
    handleGroupChange,
    handleSearch,

    /** Table section */
    searchData,
    isSearching,
    setSelectedPointIds,

    /** Export section */
    startDate,
    endDate,
    fileFormat,
    reportTypes,
    setStartDate,
    setEndDate,
    setFileFormat,
    setReportTypes,
    handleDownload,
    isDownloading: downloadMutation.isPending,
  };
};
