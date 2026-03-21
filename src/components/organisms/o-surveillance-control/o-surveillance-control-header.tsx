import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { PERIOPD_BASE_FLAG, type PeropdBaseFlagType } from "./o-surveillance-control-default";

import type { SurveillanceControlResponse } from "@/types";
import type { Dispatch, SetStateAction } from "react";

import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { Content1, H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const OSurveillanceControlHeader = ({
  peropdBaseFlag,
  setPeropdBaseFlag,
  data,
}: {
  data: SurveillanceControlResponse;
  peropdBaseFlag: PeropdBaseFlagType;
  setPeropdBaseFlag: Dispatch<SetStateAction<PeropdBaseFlagType>>;
}) => {
  const { t } = useTranslation("surveillance-control");
  const isShowCheckbox = data?.modeSpecial === "0";
  const items = [
    {
      id: "work",
      value: PERIOPD_BASE_FLAG.WORK,
      renderItem: () => (
        <div className="flex items-center gap-3 w-full">
          <Content1 className="text-foreground font-medium  min-w-[200px]">
            {t("workingDays")}
          </Content1>
          <H6
            className={cn(
              "flex gap-4 font-medium  ",
              peropdBaseFlag === PERIOPD_BASE_FLAG.WORK ? "text-primary" : "text-gray-400",
            )}
          >
            <span>{t("days.mon")}</span>
            <span>{t("days.wed")}</span>
            <span>{t("days.thu")}</span>
            <span>{t("days.tue")}</span>
            <span>{t("days.fri")}</span>
          </H6>
        </div>
      ),
    },
    {
      id: "notWork",
      value: PERIOPD_BASE_FLAG.NOT_WORK,
      renderItem: () => (
        <div className="flex items-center gap-3 ">
          <Content1 className="text-red-500 font-medium min-w-[200px] ">
            {t("nonWorkingDays")}
          </Content1>
          <H6
            className={cn(
              "flex gap-4 font-medium",
              peropdBaseFlag === PERIOPD_BASE_FLAG.NOT_WORK ? "text-primary" : "text-gray-400",
            )}
          >
            <span>{t("days.sun")}</span>
            <span>{t("days.sat")}</span>
          </H6>
        </div>
      ),
    },
  ];

  const [searchParams] = useSearchParams();
  return (
    <div className="flex max-xl:flex-col items-stretch gap-4  ">
      <Card className="p-0 w-full min-h-27.5  xl:w-[50%] 2xl:w-[40%] justify-center">
        <CardContent className="p-4 gap-4 flex items-center h-full ">
          <H6 className="flex gap-2 flex-wrap h-full items-center">
            <div>
              {t("common:timeUnit.month")} {"  "} {searchParams.get("startMM") ?? ""} {"  "}
              {t("common:timeUnit.day")} {"  "} {searchParams.get("startDD") ?? ""}
            </div>
            ~
            <div>
              {t("common:timeUnit.month")}
              {"  "}
              {searchParams.get("endMM") ?? ""}
              {"  "}
              {t("common:timeUnit.day")}
              {"  "}
              {searchParams.get("endDD") ?? ""}
            </div>
          </H6>
          <div className="border  h-full" />
          <H6>{data?.pointName}</H6>
        </CardContent>
      </Card>

      {isShowCheckbox && (
        <Card className="p-0 w-full xl:w-[50%] 2xl:w-[60%]">
          <CardContent className="p-4">
            <ARadioGroup
              value={peropdBaseFlag}
              onValueChange={(value) => setPeropdBaseFlag(value as PeropdBaseFlagType)}
              name="workingType"
              items={items}
              classNames={{
                item: "items-center first:border-b first:pb-3",
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
};
