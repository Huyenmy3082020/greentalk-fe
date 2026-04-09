import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
  type UseQueryStatesKeysMap,
} from "nuqs";
import { useTranslation } from "react-i18next";

import type { PointInfoListRequest } from "@/types";

import { Body1 } from "@/components/atoms/a-typography";
import {
  OPointInfoStatistics,
  OPointInfoTable,
  initSearchParams,
} from "@/components/organisms/o-point-info";
import { formatDateTime } from "@/lib/helpers";
import { usePointInfoListQuery } from "@/services/hooks";

export default function PointInfoPage() {
  const { t } = useTranslation("point-info");

  const [queryParams, setQueryParams] = useQueryStates<UseQueryStatesKeysMap<PointInfoListRequest>>(
    {
      keyword: parseAsString.withDefault(initSearchParams.keyword),
      groupId: parseAsString.withDefault(initSearchParams.groupId),
      typeList: parseAsArrayOf(parseAsInteger, ";").withDefault(initSearchParams.typeList),
      unitIds: parseAsArrayOf(parseAsInteger, ";").withDefault(initSearchParams.unitIds),
    },
  );

  const { data, statistics, lastUpdate, isLoading } = usePointInfoListQuery(
    queryParams as PointInfoListRequest,
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-6">
      <div className="flex flex-col gap-4 items-end">
        <Body1>
          {t("lastUpdate")}: {formatDateTime(lastUpdate, "DISPLAY_WITH_TIME")}
        </Body1>

        <OPointInfoStatistics
          pointLength={statistics.pointLength}
          demandPointLength={statistics.demandPointLength}
          devicePointLength={statistics.devicePointLength}
          softPointLength={statistics.softPointLength}
        />
      </div>
      <OPointInfoTable
        data={data}
        isLoading={isLoading}
        queryParams={queryParams as PointInfoListRequest}
        setQueryParams={setQueryParams}
      />
    </div>
  );
}
