import { useTranslation } from "react-i18next";

import { PointRenderCellDisplay } from "../o-point-list";

import { mapPointStatusDi1Di2, mapPointStatusDo, mapPointStatusIdi } from "./o-point-detail-helper";

import type { PointMeasurementInfo, PointStatusInfo } from "@/types/point.types";

import { Body2, Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";

interface MeasurementInfoProps {
  measurementInfo?: PointMeasurementInfo | null;
  pointStatus?: PointStatusInfo | null;
}

export const OPointDetailMeasurement = ({ measurementInfo, pointStatus }: MeasurementInfoProps) => {
  const { t } = useTranslation("list");

  return (
    <div className="flex flex-1 flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.measurementInfo.title")}</H6>
      <Card className="flex flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        <div className="flex w-full gap-4">
          {/* Operation Status */}
          <div className="flex flex-1 flex-col gap-2">
            <Subtitle1 className="flex-1 text-slate-900">
              {t("detail.measurementInfo.operationStatus")}
            </Subtitle1>
            <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
              <div className="flex items-center gap-2">
                <Body2 className="w-[120px] text-slate-900">
                  {t("detail.measurementInfo.di1")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  <PointRenderCellDisplay
                    text={mapPointStatusDi1Di2(pointStatus?.di1?.value ?? null, t)}
                    color={pointStatus?.di1?.color}
                  />
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-[120px] text-slate-900">
                  {t("detail.measurementInfo.di2")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  <PointRenderCellDisplay
                    text={mapPointStatusDi1Di2(pointStatus?.di2?.value ?? null, t)}
                    color={pointStatus?.di2?.color}
                  />
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-[120px] text-slate-900">
                  {t("detail.measurementInfo.iDi1")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  <PointRenderCellDisplay
                    text={mapPointStatusIdi(pointStatus?.idi1?.value ?? null, t)}
                    color={pointStatus?.idi1?.color}
                  />
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-[120px] text-slate-900">
                  {t("detail.measurementInfo.iDi2")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  <PointRenderCellDisplay
                    text={mapPointStatusIdi(pointStatus?.idi2?.value ?? null, t)}
                    color={pointStatus?.idi2?.color}
                  />
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-[120px] text-slate-900">
                  {t("detail.measurementInfo.iDi3")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  <PointRenderCellDisplay
                    text={mapPointStatusIdi(pointStatus?.idi3?.value ?? null, t)}
                    color={pointStatus?.idi3?.color}
                  />
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-[120px] text-slate-900">{t("detail.measurementInfo.do")}</Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  <Content1 className="flex-1 text-secondary-foreground">
                    <PointRenderCellDisplay
                      text={mapPointStatusDo(pointStatus?.do?.value ?? null)}
                      color={pointStatus?.do?.color}
                    />
                  </Content1>
                </Subtitle1>
              </div>
            </Card>
          </div>

          {/* Measurement Value and Measured/Set Value */}
          <div className="flex flex-1 flex-col justify-center gap-3">
            {/* Measurement Value */}
            <div className="flex flex-col gap-2">
              <Subtitle1 className="flex-1 text-slate-900">
                {t("detail.measurementInfo.measurementValue")}
              </Subtitle1>
              <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
                <div className="flex items-center gap-2">
                  <Body2 className="w-[120px] text-slate-900">
                    {t("detail.measurementInfo.totalIntegratedValue")}
                  </Body2>
                  <Content1 className="flex-1 text-secondary-foreground">
                    {measurementInfo?.pulseValue ?? EMPTY_DATA}
                  </Content1>
                </div>
                <Separator className="bg-gray-200" />
                <div className="flex items-start gap-2">
                  <Body2 className="w-[120px] text-slate-900">
                    {t("detail.measurementInfo.hourlyDifferenceValue")}
                  </Body2>
                  <Subtitle1 className="flex-1 text-secondary-foreground">
                    {measurementInfo?.pulseValueHour ?? EMPTY_DATA}
                  </Subtitle1>
                </div>
                <Separator className="bg-gray-200" />
                <div className="flex items-start gap-2">
                  <Body2 className="w-[120px] text-slate-900">
                    {t("detail.measurementInfo.dailyDifferenceValue")}
                  </Body2>
                  <Subtitle1 className="flex-1 text-secondary-foreground">
                    {measurementInfo?.pulseValueDay ?? EMPTY_DATA}
                  </Subtitle1>
                </div>
              </Card>
            </div>

            {/* Measured/Set Value */}
            <div className="flex flex-col gap-2">
              <Subtitle1 className="flex-1 text-slate-900">
                {t("detail.measurementInfo.measuredOrSetValue")}
              </Subtitle1>
              <Card className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-none">
                <div className="flex items-center gap-2">
                  <Body2 className="w-[120px] text-slate-900">
                    {t("detail.measurementInfo.measuredOrSetValue")}
                  </Body2>
                  <Content1 className="flex-1 text-secondary-foreground">
                    {measurementInfo?.analogValue ?? EMPTY_DATA}
                  </Content1>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
