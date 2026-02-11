import { ChevronUp } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { ActualChart } from "./actual-chart";

import type HighchartsReact from "highcharts-react-official";

import { AButton } from "@/components/atoms/a-button";
import { H6 } from "@/components/atoms/a-typography";
import {
  getComparisonDates,
  MComparisonDatesPopup,
} from "@/components/molecules/m-popup/m-comparison-date-popup";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { formatDateTime } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import { useODActualQuery } from "@/services/hooks";
import { useComparisonDateStore } from "@/stores";
import { MenuId, type DemandPointSelect } from "@/types";

interface Props {
  currentPointSelected?: DemandPointSelect;
}
export const OfficialDemandActual = ({ currentPointSelected }: Props) => {
  const { t } = useTranslation("official-demand");
  const chartRef = React.useRef<HighchartsReact.RefObject>(null);

  const [showChart, setShowChart] = React.useState(true);

  const { comparisonDatesByScreen } = useComparisonDateStore(
    useShallow((state) => ({
      comparisonDatesByScreen: state.comparisonDatesByScreen,
    })),
  );

  const comparisonDates = comparisonDatesByScreen[MenuId.OFFICIAL_DEMAND];

  const dates = React.useMemo(() => {
    return getComparisonDates(comparisonDates);
  }, [comparisonDates]);

  const [openComparisonDate, setOpenComparisonDate] = React.useState(false);

  const { data, isLoading } = useODActualQuery({
    pathParams: {
      pointId: currentPointSelected?.pointId,
    },
    requestBody: {
      dates,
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
      chart.showLoading(t("chart.loadingData", { ns: "common" }));
    } else {
      chart.hideLoading();
    }
  }, [t, isLoading]);

  return (
    <div className="space-y-2">
      <div className="flex justify-between" onClick={() => setShowChart(!showChart)}>
        <H6>
          {t("actual.title", {
            pointName: currentPointSelected?.pointName || "",
            date: data?.actualDate ? formatDateTime(data?.actualDate, "MONTH_DATE") : "--～--",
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
            <AButton onClick={handleOpenComparison}>{t("actual.comparisonDate")}</AButton>
          </CardAction>
        </CardHeader>
        <CardContent className="px-4 h-[430px]">
          <ActualChart ref={chartRef} data={data} chartLabels={chartLabels} />
        </CardContent>
      </Card>
      <MComparisonDatesPopup open={openComparisonDate} onOpenChange={setOpenComparisonDate} />
    </div>
  );
};
