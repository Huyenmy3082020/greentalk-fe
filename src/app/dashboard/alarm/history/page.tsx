import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates } from "nuqs";

import type { AlarmFilterQuery } from "@/types";

import { defaultAlarmFilter } from "@/components/organisms/o-alarm/o-alarm-filter-defaults";
import { OAlarmTable } from "@/components/organisms/o-alarm/o-alarm-table";
import { useAlarmListQuery } from "@/services/hooks";

export default function AlarmHistoryPage() {
  const [filter, setFilter] = useQueryStates({
    groupId: parseAsInteger.withDefault(defaultAlarmFilter.groupId ?? 0),
    levels: parseAsArrayOf(parseAsInteger, ";").withDefault(defaultAlarmFilter.levels),
    toAlertOutbreakTime: parseAsString.withDefault(defaultAlarmFilter.toAlertOutbreakTime),
    fromAlertOutbreakTime: parseAsString.withDefault(defaultAlarmFilter.fromAlertOutbreakTime),
    confirm: parseAsInteger,
    groupName: parseAsString.withDefault(defaultAlarmFilter.groupName),
    confirmName: parseAsString.withDefault(defaultAlarmFilter.confirmName),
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
