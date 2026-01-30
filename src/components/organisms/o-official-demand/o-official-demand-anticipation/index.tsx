import { useTranslation } from "react-i18next";

import { AnticipationChart } from "./anticipation-chart";
import { StatsPanel } from "./stats-panel";

import type { ODAnticipationData } from "@/types";

import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  anticipationData: ODAnticipationData | null;
}
export const OfficialDemandAnticipation = ({ anticipationData }: Props) => {
  const { t } = useTranslation("official-demand");
  const formatCurrentTime = () => {
    if (!anticipationData) return "";
    const { curYear, curMonth, curDay, curHour, curMinute } = anticipationData;
    return t("anticipation.time", {
      year: curYear,
      month: curMonth,
      day: curDay,
      hour: String(curHour).padStart(2, "0"),
      minute: String(curMinute).padStart(2, "0"),
    });
  };
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <H6>
          {t("anticipation.title", {
            pointName: anticipationData?.pointName || "",
            from: anticipationData?.anticipationFrom || "",
            to: anticipationData?.anticipationTo || "",
          })}
        </H6>{" "}
        <H6>{formatCurrentTime()}</H6>
      </div>
      <Card className="py-4 h-auto">
        <CardContent className="px-4 flex flex-col items-center @3xl:flex-row gap-6 ">
          <div className="w-full @3xl:max-w-[calc(100%-274px-24px)]">
            <AnticipationChart data={anticipationData} />
          </div>
          <div className="w-full @3xl:w-[274px] h-fit">
            <StatsPanel data={anticipationData} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
