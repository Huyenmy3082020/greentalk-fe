import { parseAsBoolean, parseAsString, useQueryStates } from "nuqs";

import { OGraphicListTable } from "@/components/organisms/o-graphic-list";
import { useGraphicListQuery } from "@/services/hooks/use-graphic";

export default function GraphicListPage() {
  const [filter, setFilter] = useQueryStates({
    name: parseAsString.withDefault(""),
    isSearch: parseAsBoolean.withDefault(true),
  });

  const { data, isLoading } = useGraphicListQuery({
    ...filter,
  });

  return (
    <OGraphicListTable
      data={data}
      filter={{ ...filter }}
      isLoading={isLoading}
      setFilter={setFilter}
    />
  );
}
