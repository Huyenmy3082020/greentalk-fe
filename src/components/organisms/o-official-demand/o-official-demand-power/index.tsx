import React from "react";
import { useTranslation } from "react-i18next";

import { PowerChart } from "./power-chart";
import { processPowerData } from "./power-chart.helper";

import type { DemandPointSelect } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { ASwitchButton, type ASwitchButtonItem } from "@/components/atoms/a-switch";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { useODPowerQuery } from "@/services/hooks";

interface Props {
  currentPointSelected?: DemandPointSelect;
}
export const OfficialDemandPower = ({ currentPointSelected }: Props) => {
  const { t } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const [isOneDay, setIsOneDay] = React.useState<boolean>(true); // 1 day = true, zoom = false

  const { data, isLoading } = useODPowerQuery({
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },

    options: {
      // refetchInterval: 1 * 1000, // 1s
      enabled: !!currentPointSelected?.pointId,
    },
  });

  const processedData = React.useMemo(() => {
    if (!data) return null;
    return processPowerData(data, 30);
  }, [data]);

  const handleZoomChange = React.useCallback(
    (isOneDay: boolean) => {
      setIsOneDay(isOneDay);

      if (chartRef.current?.chart) {
        const chart = chartRef.current.chart;
        const totalPoints = processedData?.dataPoints.length ?? 0;

        if (isOneDay && totalPoints > 0) {
          const lastTimestamp = processedData?.dataPoints?.[totalPoints - 1].timestamp ?? 0;
          const oneDayAgo = lastTimestamp - 24 * 60 * 60 * 1000;
          chart.xAxis[0].setExtremes(oneDayAgo, lastTimestamp, false, false);
        } else if (totalPoints > 0) {
          chart.xAxis[0].setExtremes(
            processedData?.dataPoints[0].timestamp,
            processedData?.dataPoints[totalPoints - 1].timestamp,
            false,
            false,
          );
        }
      }
    },
    [chartRef, processedData?.dataPoints],
  );

  const buttons: [ASwitchButtonItem, ASwitchButtonItem] = React.useMemo(
    () => [
      {
        label: t("power.zoom"),
      },
      {
        label: t("power.oneDay"),
      },
    ],
    [t],
  );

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
      <H6>
        {t("power.title", {
          pointName: currentPointSelected?.pointName || "",
        })}
      </H6>
      <Card className="py-4 border-none">
        <CardHeader className="px-4">
          <CardAction>
            <ASwitchButton
              buttons={buttons}
              classNames={{
                wrapper: "w-[135px]",
              }}
              checked={isOneDay}
              onCheckedChange={handleZoomChange}
            />
          </CardAction>
        </CardHeader>
        <CardContent className="px-4">
          <PowerChart
            ref={chartRef}
            data={data}
            isOneDay={isOneDay}
            processedData={processedData}
          />
        </CardContent>
      </Card>
    </div>
  );
};
