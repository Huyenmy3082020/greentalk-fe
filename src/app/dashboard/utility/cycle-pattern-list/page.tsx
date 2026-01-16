import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { CyclePatternRequest } from "@/types";

import { OCyclePatternListTable } from "@/components/organisms/o-cycle-pattern-list";
import { useCyclePatternQuery } from "@/services/hooks/use-cycle-pattern";
export default function CyclePatternListPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<CyclePatternRequest>>({
    keyword: parseAsString.withDefault(""),
  });

  const { data, isLoading } = useCyclePatternQuery(filter as CyclePatternRequest);
  return (
    <OCyclePatternListTable
      data={data}
      isLoading={isLoading}
      filter={filter as CyclePatternRequest}
      setFilter={setFilter}
    />
  );
}
