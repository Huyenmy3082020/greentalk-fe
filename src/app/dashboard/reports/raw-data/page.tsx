import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { RawDataReportQueryParams } from "@/types/raw-report.type";

import { ORawDataReportTable } from "@/components/organisms/o-raw-data-report/o-raw-data-report-table";

export default function RawDataReportPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<RawDataReportQueryParams>>({
    groupId: parseAsString.withDefault("") || "",
  });
  return (
    <div>
      <ORawDataReportTable
        isLoading={false}
        filter={filter}
        setFilter={setFilter}
        data={[
          {
            group1: "1",
            group2: "2",
            pointName: "123",
          },
        ]}
      />
    </div>
  );
}
