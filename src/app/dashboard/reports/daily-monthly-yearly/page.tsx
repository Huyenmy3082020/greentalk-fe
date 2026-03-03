import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { DailyReportQueryParams } from "@/types";

import { ODailyReportTable } from "@/components/organisms/o-daily-report";

export default function DailyMonthlyYearlyReportsPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<DailyReportQueryParams>>({
    groupId: parseAsString.withDefault("") || "",
  });
  return (
    <div>
      <ODailyReportTable
        filter={filter}
        setFilter={setFilter}
        isLoading={false}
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
