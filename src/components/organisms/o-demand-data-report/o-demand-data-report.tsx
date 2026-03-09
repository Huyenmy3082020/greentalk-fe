import { ODemandDataReportExport } from "./o-demand-data-report-export";
import { ODemandDataReportSearch } from "./o-demand-data-report-search";
import { ODemandDataReportTable } from "./o-demand-data-report-table";
import { useDemandDataReport } from "./use-demand-data-report";

/**
 * Description: Container organism that composes all demand data report sub-components.
 * Owns all state via useDemandDataReport hook and passes data/handlers to children.
 */
export const ODemandDataReport = () => {
  const {
    pointGroups,
    selectedGroupId,
    handleGroupChange,
    handleSearch,
    searchData,
    isSearching,
    setSelectedPointIds,
    startDate,
    endDate,
    fileFormat,
    reportTypes,
    setStartDate,
    setEndDate,
    setFileFormat,
    setReportTypes,
    handleDownload,
    isDownloading,
  } = useDemandDataReport();

  return (
    <div className="flex flex-col gap-4">
      {/* Group search area */}
      <ODemandDataReportSearch
        pointGroups={pointGroups}
        selectedGroupId={selectedGroupId}
        onGroupChange={handleGroupChange}
        onSearch={handleSearch}
      />

      {/* Data table */}
      <ODemandDataReportTable
        data={searchData}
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
        isDownloading={isDownloading}
      />
    </div>
  );
};
