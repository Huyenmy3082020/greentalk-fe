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
        <div className="flex items-center gap-3 ">
          <Content1 className="text-foreground font-medium  ">{t("workingDays")}</Content1>
        </div>
      ),
    },
    {
      id: "notWork",
      value: PERIOPD_BASE_FLAG.NOT_WORK,
      renderItem: () => (
        <div className="flex items-center gap-3 ">
          <Content1 className="text-red-500 font-medium  ">{t("nonWorkingDays")}</Content1>
        </div>
      ),
    },
  ];
  const dayOfWeeks =
    peropdBaseFlag === PERIOPD_BASE_FLAG.WORK ? data?.workDayOfWeeks : data?.notWorkDayOfWeeks;
  const [searchParams] = useSearchParams();
  return (
    <div className="flex max-xl:flex-col items-stretch gap-4  ">
      <Card className="p-0 w-full   xl:w-[50%]  justify-center">
        <CardContent className="p-4 gap-4 flex items-center  min-h-[90px] ">
          <H6 className="flex gap-2 flex-wrap h-full items-center">
            <div>
              {searchParams.get("peropdBaseFlag") === "2" && `${searchParams.get("year") ?? ""}-`}
              {searchParams.get("startMM") ?? ""}-{searchParams.get("startDD") ?? ""}
            </div>
            ~
            <div>
              {searchParams.get("peropdBaseFlag") === "2" && `${searchParams.get("year") ?? ""}-`}
              {searchParams.get("endMM") ?? ""}-{searchParams.get("endDD") ?? ""}
            </div>
          </H6>
          <div className="min-h-[58px] border " />
          <H6>{`【 ${data?.pointName || ""} 】`}</H6>
        </CardContent>
      </Card>

      {isShowCheckbox && (
        <Card className="p-0 w-full xl:w-[50%]  ">
          <CardContent className="p-4 space-y-2  min-h-[90px] ">
            <ARadioGroup
              value={peropdBaseFlag}
              onValueChange={(value) => setPeropdBaseFlag(value as PeropdBaseFlagType)}
              name="workingType"
              items={items}
              className="flex gap-[78px]"
            />
            <div className="border-t " />
            <div className="flex gap-2">
              {dayOfWeeks?.map((week) => (
                <H6
                  key={week.name}
                  className={cn(
                    "font-medium px-1 py-0.5",
                    week.value === "1" ? "text-black" : "text-gray-400",
                  )}
                >
                  {t(`days.${week.name}`)}
                </H6>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
