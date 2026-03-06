import React from "react";
import { useTranslation } from "react-i18next";

import {
  ODemandDataReportExport,
  ODemandDataReportSearch,
  ODemandDataReportTable,
} from "@/components/organisms/o-demand-data-report";
import { formatDateTime } from "@/lib/helpers";
import { notification } from "@/lib/notification";
import { usePointGroupQuery } from "@/services/hooks/use-point-group";
import {
  useDemandDataDownloadMutation,
  useDemandDataSearchQuery,
} from "@/services/hooks/use-report-demand";
import {
  FileFormatValue,
  ReportTypeValue,
  type FileFormat,
  type ReportType,
} from "@/types/report.types";

export default function DemandDataReportPage() {
  const { t } = useTranslation("demand-data-report");

  const { data: pointGroups } = usePointGroupQuery();
  const [selectedGroupId, setSelectedGroupId] = React.useState<string>("");

  /** Tracks the groupId that was actually searched, triggers useQuery refetch */
  const [searchedGroupId, setSearchedGroupId] = React.useState<string>("");

  const { data, isLoading: isSearching } = useDemandDataSearchQuery(searchedGroupId || undefined);

  const [selectedPointIds, setSelectedPointIds] = React.useState<string[]>([]);

  const [startDate, setStartDate] = React.useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = React.useState<Date | undefined>(new Date());
  const [fileFormat, setFileFormat] = React.useState<FileFormat>(FileFormatValue.PDF);
  const [reportTypes, setReportTypes] = React.useState<ReportType[]>([ReportTypeValue.DAILY]);

  const downloadMutation = useDemandDataDownloadMutation();

  /**
   * Description: Triggers API refetch based on selected group.
   * @returns {void}
   */
  const handleSearch = React.useCallback(() => {
    setSearchedGroupId(selectedGroupId);
  }, [selectedGroupId]);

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

    downloadMutation.mutate({
      pointIdList: selectedPointIds,
      dateFrom: formatDateTime(startDate, "DISPLAY_WITH_TIME"),
      dateTo: formatDateTime(endDate, "DISPLAY_WITH_TIME"),
      exportType: fileFormat,
      reportTypeList: reportTypes,
    });
  }, [selectedPointIds, startDate, endDate, fileFormat, reportTypes, downloadMutation, t]);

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
        data={data}
        isLoading={isSearching}
        onRowSelectionChange={setSelectedPointIds}
      />

      {/* Export section */}
      <ODemandDataReportExport
        startDate={startDate}
        endDate={endDate}
        fileFormat={fileFormat}
        reportTypes={reportTypes}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onFileFormatChange={setFileFormat}
        onReportTypesChange={setReportTypes}
        onDownload={handleDownload}
        isDownloading={downloadMutation.isPending}
      />
    </div>
  );
}
