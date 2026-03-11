import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { DailyReportQueryParams } from "@/types";

import { ODailyReportTable } from "@/components/organisms/o-daily-report";
import { useDailyReportQuery } from "@/services/hooks/use-daily-report";

export default function DailyMonthlyYearlyReportsPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<DailyReportQueryParams>>({
    groupId: parseAsString.withDefault("") || "",
  });
  const { data, isLoading } = useDailyReportQuery(filter as DailyReportQueryParams);
  return (
    <ODailyReportTable filter={filter} setFilter={setFilter} isLoading={isLoading} data={data} />
  );
}
