import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";

import { OSurveillanceInfoTable } from "./o-surveillance-info-table";
import { initSearchParams } from "./o-surveillance-info.helper";

import type { SurveillanceInfoListRequest } from "@/types";

import { useSurveillanceInfoListQuery } from "@/services/hooks";

export const OSurveillanceInfoList = () => {
  const [queryParams, setQueryParams] = useQueryStates<
    UseQueryStatesKeysMap<SurveillanceInfoListRequest>
  >({
    keyword: parseAsString.withDefault(initSearchParams.keyword),
    group: parseAsString.withDefault(initSearchParams.group),
    typeList: parseAsArrayOf(parseAsInteger, ";").withDefault(initSearchParams.typeList),
  });

  const { data, isLoading } = useSurveillanceInfoListQuery(
    queryParams as SurveillanceInfoListRequest,
  );

  return (
    <OSurveillanceInfoTable
      data={data}
      isLoading={isLoading}
      queryParams={queryParams as SurveillanceInfoListRequest}
      setQueryParams={setQueryParams}
    />
  );
};
