import { parseAsArrayOf, parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { PointListQueryParams } from "@/types";

import { OPointListTable } from "@/components/organisms/o-point-list";
import { useListPointsQuery } from "@/services/hooks";

export default function PointListPage() {
  // Query

  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<PointListQueryParams>>({
    keyword: parseAsString.withDefault(""),
    groupId: parseAsString.withDefault(""),
    typeList: parseAsArrayOf(parseAsString, ";").withDefault([]),
    pointStatus: parseAsString.withDefault(""),
    alertList: parseAsArrayOf(parseAsString, ";").withDefault([]),
  });
  const { data, isLoading } = useListPointsQuery(filter as PointListQueryParams);

  return (
    <OPointListTable
      data={data}
      isLoading={isLoading}
      filter={filter as PointListQueryParams}
      setFilter={setFilter}
    />
  );
}
