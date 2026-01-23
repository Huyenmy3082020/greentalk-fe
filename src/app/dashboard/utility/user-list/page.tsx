import { parseAsString, useQueryStates, type UseQueryStatesKeysMap } from "nuqs";

import type { UserFilter } from "@/types";

import { OUserListTable } from "@/components/organisms/o-user-list";
import { useListUserQuery } from "@/services/hooks";

export default function UserListPage() {
  const [filter, setFilter] = useQueryStates<UseQueryStatesKeysMap<UserFilter>>({
    keyword: parseAsString.withDefault(""),
  });
  const { data, isLoading } = useListUserQuery(filter as UserFilter);
  return (
    <OUserListTable
      filter={filter as UserFilter}
      setFilter={setFilter}
      isLoading={isLoading}
      data={data}
    />
  );
}
