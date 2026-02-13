import { ChevronUp } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import { OFFICIAL_DEMAND_POLLING_INTERVAL_MS } from "../o-official-demand.constants";

import { PowerChart } from "./power-chart";
import { processPowerData } from "./power-chart.helper";

import type { DemandPointSelect } from "@/types";
import type HighchartsReact from "highcharts-react-official";

// import { type ASwitchButtonItem } from "@/components/atoms/a-switch";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useODPowerQuery } from "@/services/hooks";

interface Props {
  currentPointSelected?: DemandPointSelect;
}
export const OfficialDemandPower = ({ currentPointSelected }: Props) => {
  const { t } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const [isOneDay] = React.useState<boolean>(true); // 1 day = true, zoom = false
  const [showChart, setShowChart] = React.useState(true);

  const { data, isLoading } = useODPowerQuery({
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },
    options: {
      enabled: !!currentPointSelected?.pointId,
      refetchInterval: OFFICIAL_DEMAND_POLLING_INTERVAL_MS,
    },
  });

  const chartData = React.useMemo(() => {
    if (!data) return null;
    const timingHourly = Number(data.timingHourly);
    return processPowerData(data, Number.isFinite(timingHourly) ? timingHourly : 0);
  }, [data]);

  // const handleZoomChange = React.useCallback((isOneDay: boolean) => {
  //   setIsOneDay(isOneDay);
  // }, []);

  // const buttons: [ASwitchButtonItem, ASwitchButtonItem] = React.useMemo(
  //   () => [
  //     {
  //       label: t("power.zoom"),
  //     },
  //     {
  //       label: t("power.oneDay"),
  //     },
  //   ],
  //   [t],
  // );

  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;

    if (isLoading) {
      chart.showLoading(t("chart.loadingData", { ns: "common" }));
    } else {
      chart.hideLoading();
    }
  }, [t, isLoading]);

  return (
    <div className="space-y-2">
      <div className="flex justify-between" onClick={() => setShowChart(!showChart)}>
        <H6>
          {t("power.title", {
            pointName: currentPointSelected?.pointName || "",
          })}
        </H6>
        <ChevronUp
          className={cn(
            "siz-6 text-gray-400 transition-all",
            !showChart ? "rotate-180" : "rotate-0",
          )}
        />
      </div>

      <Card className={cn("py-4 border-none", !showChart ? "hidden" : "flex")}>
        <CardHeader className="px-4">
          <CardAction>
            {/* <ASwitchButton
              buttons={buttons}
              classNames={{
                wrapper: "w-[135px]",
              }}
              checked={isOneDay}
              onCheckedChange={handleZoomChange}
            /> */}
          </CardAction>
        </CardHeader>
        <CardContent className="px-4 h-[430px]">
          <PowerChart ref={chartRef} data={chartData} isOneDay={isOneDay} />
        </CardContent>
      </Card>
    </div>
  );
};
