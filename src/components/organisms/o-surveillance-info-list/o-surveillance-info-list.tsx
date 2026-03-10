import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";

import { OSurveillanceInfoTable } from "./o-surveillance-info-table";
import { initSearchParams } from "./o-surveillance-info.helper";

import type { SurveillanceInfoListParams } from "@/types";

import { useSurveillanceInfoListQuery } from "@/services/hooks";

export const OSurveillanceInfoList = () => {
  const [queryParams, setQueryParams] = useQueryStates<
    UseQueryStatesKeysMap<SurveillanceInfoListParams>
  >({
    keyword: parseAsString.withDefault(initSearchParams.keyword),
    groupId: parseAsString.withDefault(initSearchParams.groupId),
    typeList: parseAsArrayOf(parseAsInteger, ";").withDefault(initSearchParams.typeList),
  });

  const { data, isLoading } = useSurveillanceInfoListQuery(
    queryParams as SurveillanceInfoListParams,
  );

  return (
    <OSurveillanceInfoTable
      data={data}
      isLoading={isLoading}
      queryParams={queryParams as SurveillanceInfoListParams}
      setQueryParams={setQueryParams}
    />
  );
};
