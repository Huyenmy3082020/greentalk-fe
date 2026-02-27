import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { GraphicListQuery } from "@/types";

import { OGraphicListTable } from "@/components/organisms/o-graphic-list";
import { useGraphicListQuery } from "@/services/hooks/use-graphic";

export default function GraphicListPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<GraphicListQuery>>({
    name: parseAsString.withDefault(""),
  });
  const { data, isLoading } = useGraphicListQuery(filter as GraphicListQuery);
  return (
    <OGraphicListTable
      data={data}
      filter={filter as GraphicListQuery}
      isLoading={isLoading}
      setFilter={setFilter}
    />
  );
}
