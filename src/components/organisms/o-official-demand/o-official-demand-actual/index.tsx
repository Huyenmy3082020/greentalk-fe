import React from "react";
import { useTranslation } from "react-i18next";

import { ActualChart } from "./actual-chart";
import { ActualChartComparisonDates } from "./actual-chart-comparison-dates";

import type { DemandPointSelect } from "@/types";
import type HighchartsReact from "highcharts-react-official";

import { AButton } from "@/components/atoms/a-button";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { DATE_FORMATS } from "@/lib/configs";
import { formatDateTime } from "@/lib/format";
import { useODActualQuery } from "@/services/hooks";

interface Props {
  currentPointSelected?: DemandPointSelect;
}
export const OfficialDemandActual = ({ currentPointSelected }: Props) => {
  const { t } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const [openComparisonDate, setOpenComparisonDate] = React.useState(false);

  const { data, isLoading } = useODActualQuery({
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },
    requestBody: {
      dates: [],
    },
    options: {
      // refetchInterval: 1 * 1000, // 1s
      enabled: !!currentPointSelected?.pointId,
    },
  });

  const chartLabels = React.useMemo(
    () => ({
      today: t("actual.today"),
      target: t("actual.targetValue"),
    }),
    [t],
  );

  const handleOpenComparison = () => {
    setOpenComparisonDate(true);
  };

  React.useEffect(() => {
    const chart = chartRef.current?.chart;
    if (!chart) return;

    if (isLoading) {
      chart.showLoading();
    } else {
      chart.hideLoading();
    }
  }, [isLoading]);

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
        {t("actual.title", {
          pointName: currentPointSelected?.pointName || "",
          date: data?.actualDate
            ? formatDateTime(data?.actualDate, DATE_FORMATS.MONTH_DATE_FORMAT)
            : "--～--",
        })}
      </H6>
      <Card className="py-4 border-none">
        <CardHeader className="px-4">
          <CardAction>
            <AButton onClick={handleOpenComparison}>{t("actual.comparisonDate")}</AButton>
          </CardAction>
        </CardHeader>
        <CardContent className="px-4">
          <ActualChart ref={chartRef} data={data} chartLabels={chartLabels} />
        </CardContent>
      </Card>
      <ActualChartComparisonDates open={openComparisonDate} onOpenChange={setOpenComparisonDate} />
    </div>
  );
};
