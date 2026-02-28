import React from "react";
import { useTranslation } from "react-i18next";

import type { FileFormat, ReportType } from "@/types/report.types";

import {
  ODemandDataReportExport,
  ODemandDataReportSearch,
  ODemandDataReportTable,
} from "@/components/organisms/o-demand-data-report";
import { MOCK_DEMAND_DATA_POINTS } from "@/components/organisms/o-demand-data-report/o-demand-data-report-mock";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import { usePointGroupQuery } from "@/services/hooks/use-point-group";
import {
  useDemandDataDownloadMutation,
  useDemandDataSearchQuery,
} from "@/services/hooks/use-report-demand";

/** @constant USE_MOCK - Toggle mock data mode. Set to false to use real API. */
const USE_MOCK = true;

export default function DemandDataReportPage() {
  const { t } = useTranslation("demand-data-report");

  const { data: pointGroups } = usePointGroupQuery();
  const [selectedGroupId, setSelectedGroupId] = React.useState<string>("");

  /** Tracks the groupId that was actually searched, triggers useQuery refetch */
  const [searchedGroupId, setSearchedGroupId] = React.useState<string>("");

  const { data: apiData, isLoading: isSearching } = useDemandDataSearchQuery(
    searchedGroupId || undefined,
  );

  const [mockData, setMockData] = React.useState(MOCK_DEMAND_DATA_POINTS);
  const tableData = USE_MOCK ? mockData : apiData;
  const [selectedPointIds, setSelectedPointIds] = React.useState<string[]>([]);

  const [startDate, setStartDate] = React.useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = React.useState<Date | undefined>(new Date());
  const [fileFormat, setFileFormat] = React.useState<FileFormat>("pdf");
  const [reportType, setReportType] = React.useState<ReportType>("daily");

  const downloadMutation = useDemandDataDownloadMutation();

  /**
   * Description: Filters mock data or triggers API refetch based on selected group.
   * @returns {void}
   */
  const handleSearch = React.useCallback(() => {
    if (USE_MOCK) {
      if (!selectedGroupId) {
        setMockData(MOCK_DEMAND_DATA_POINTS);
      } else {
        setMockData(
          MOCK_DEMAND_DATA_POINTS.filter(
            (p) => p.groupName1.includes(selectedGroupId) || p.groupName2.includes(selectedGroupId),
          ),
        );
      }
      return;
    }

    setSearchedGroupId(selectedGroupId);
  }, [selectedGroupId]);

  /**
   * Description: Validates selection and triggers report download (mock or real API).
   * @returns {void}
   */
  const handleDownload = React.useCallback(() => {
    if (selectedPointIds.length === 0) {
      notification.warning(t("validation.selectPoints"));
      return;
    }
    if (!reportType) {
      notification.warning(t("validation.selectReportType"));
      return;
    }

    if (!startDate || !endDate) return;

    if (USE_MOCK) {
      // eslint-disable-next-line no-console
      console.log("Mock download:", {
        pointIds: selectedPointIds,
        startDate: formatDateTime(startDate, "DISPLAY_WITH_TIME"),
        endDate: formatDateTime(endDate, "DISPLAY_WITH_TIME"),
        fileFormat,
        reportType,
      });
      return;
    }

    downloadMutation.mutate({
      pointIds: selectedPointIds,
      startDate: formatDateTime(startDate, "DISPLAY_WITH_TIME"),
      endDate: formatDateTime(endDate, "DISPLAY_WITH_TIME"),
      fileFormat,
      reportType,
    });
  }, [selectedPointIds, startDate, endDate, fileFormat, reportType, downloadMutation, t]);

  return (
    <div className="flex flex-col gap-4">
      {/* Group search area */}
      <ODemandDataReportSearch
        pointGroups={pointGroups}
        selectedGroupId={selectedGroupId}
        onGroupChange={setSelectedGroupId}
        onSearch={handleSearch}
      />

      {/* Data table */}
      <ODemandDataReportTable
        data={tableData}
        isLoading={isSearching}
        onRowSelectionChange={setSelectedPointIds}
      />

      {/* Export section */}
      <ODemandDataReportExport
        startDate={startDate}
        endDate={endDate}
        fileFormat={fileFormat}
        reportType={reportType}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onFileFormatChange={setFileFormat}
        onReportTypeChange={setReportType}
        onDownload={handleDownload}
        isDownloading={downloadMutation.isPending}
      />
    </div>
  );
}
