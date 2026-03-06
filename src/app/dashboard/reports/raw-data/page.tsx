import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { RawDataReportQueryParams } from "@/types/raw-report.type";

import { ORawDataReportTable } from "@/components/organisms/o-raw-data-report/o-raw-data-report-table";
import { useRawDataReportQuery } from "@/services/hooks";

export default function RawDataReportPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<RawDataReportQueryParams>>({
    groupId: parseAsString.withDefault("") || "",
  });
  const { data, isLoading } = useRawDataReportQuery(filter as RawDataReportQueryParams);

  return (
    <>
      <ORawDataReportTable
        isLoading={isLoading}
        filter={filter}
        setFilter={setFilter}
        data={data || []}
      />
    </>
  );
}
