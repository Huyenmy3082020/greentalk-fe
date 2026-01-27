import { parseAsArrayOf, parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { AlarmFilterQuery } from "@/types";

import { OAlarmTable } from "@/components/organisms/o-alarm/o-alarm-table";
import { useAlarmListQuery } from "@/services/hooks";

export default function AlarmHistoryPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<AlarmFilterQuery>>({
    startDate: parseAsString.withDefault(""),
    pointName: parseAsString.withDefault(""),
    group: parseAsString.withDefault(""),
    alertLevel: parseAsArrayOf(parseAsString, ";").withDefault([]),
    confirmed: parseAsString.withDefault(""),
  });
  const { data, isLoading } = useAlarmListQuery(filter as AlarmFilterQuery);
  return (
    <OAlarmTable
      data={data}
      isLoading={isLoading}
      filter={filter as AlarmFilterQuery}
      setFilter={setFilter}
    />
  );
}
