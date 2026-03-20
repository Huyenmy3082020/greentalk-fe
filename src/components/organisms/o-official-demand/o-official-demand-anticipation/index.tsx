import React from "react";
import { useTranslation } from "react-i18next";

import { OFFICIAL_DEMAND_POLLING_INTERVAL_MS } from "../o-official-demand.constants";

import { AnticipationChart } from "./anticipation-chart";
import { StatsPanel } from "./stats-panel";

import type { DemandPointSelect } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { ALoading } from "@/components/atoms/a-loading";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime } from "@/lib/helpers";
import { useODAnticipationQuery } from "@/services/hooks";

interface Props {
  currentPointSelected?: DemandPointSelect;
  currentTime?: number;
}
export const OfficialDemandAnticipation = ({ currentTime, currentPointSelected }: Props) => {
  const { t } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const { data, isLoading } = useODAnticipationQuery({
    currentTime,
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },
    options: {
      enabled: !!currentPointSelected?.pointId,
      staleTime: 0,
      refetchInterval: OFFICIAL_DEMAND_POLLING_INTERVAL_MS,
    },
  });

  const formatCurrentTime = React.useCallback(() => {
    if (!data?.curDate) return "";
    return t("anticipation.time", {
      date: formatDateTime(data?.curDate, "DATE_TIME_YMD_HM"),
    });
  }, [t, data?.curDate]);

  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <H6>
          {t("anticipation.title", {
            pointName: currentPointSelected?.pointName || "",
            from: data?.anticipationFrom || "--:--",
            to: data?.anticipationTo || "--:--",
          })}
        </H6>
        <H6>{formatCurrentTime()}</H6>
      </div>
      <Card className="py-4 h-auto">
        <CardContent className="px-4 flex flex-col items-center @3xl:flex-row gap-6 ">
          <div className="w-full @3xl:max-w-[calc(100%-274px-24px)]">
            {isLoading ? (
              <div className="w-full h-[300px] flex items-center justify-center">
                <ALoading className="size-8" />
              </div>
            ) : (
              <AnticipationChart chartRef={chartRef} data={data} />
            )}
          </div>
          <div className="w-full @3xl:w-[274px] h-fit">
            <StatsPanel data={data} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
