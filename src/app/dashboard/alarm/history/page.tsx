import { parseAsArrayOf, parseAsInteger, parseAsString, useQueryStates } from "nuqs";

import type { AlarmFilterQuery } from "@/types";

import { DEFAULT_ALARM_FILTER } from "@/components/organisms/o-alarm/alarm-filter-defaults";
import { OAlarmTable } from "@/components/organisms/o-alarm/o-alarm-table";
import { useAlarmListQuery } from "@/services/hooks";

export default function AlarmHistoryPage() {
  const [filter, setFilter] = useQueryStates({
    groupId: parseAsInteger.withDefault(DEFAULT_ALARM_FILTER.groupId ?? 0),
    levels: parseAsArrayOf(parseAsInteger, ";").withDefault(DEFAULT_ALARM_FILTER.levels),
    toAlertOutbreakTime: parseAsString.withDefault(DEFAULT_ALARM_FILTER.toAlertOutbreakTime),
    fromAlertOutbreakTime: parseAsString.withDefault(DEFAULT_ALARM_FILTER.fromAlertOutbreakTime),
    confirm: parseAsInteger.withDefault(DEFAULT_ALARM_FILTER.confirm),
    groupName: parseAsString.withDefault(DEFAULT_ALARM_FILTER.groupName),
    confirmName: parseAsString.withDefault(DEFAULT_ALARM_FILTER.confirmName),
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
