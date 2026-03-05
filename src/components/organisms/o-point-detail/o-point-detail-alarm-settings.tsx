import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { PointRenderCellDisplay } from "../o-point-list";
import { mapPointAlertLevelI18n } from "../o-point-list/o-point-list-helper";

import type { PointAlarmSettings } from "@/types";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { Body2, Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/constants";
import { useListAlertDetailQuery } from "@/services/hooks";

interface AlarmSettingsProps {
  alarmSettings?: PointAlarmSettings | null;
}

export const OPointDetailAlarmSettings = ({ alarmSettings }: AlarmSettingsProps) => {
  const { t } = useTranslation("list");
  const surveillanceNameList = useMemo(() => {
    return (
      alarmSettings?.surveillanceNameList
        ?.filter((item) => item?.id)
        ?.map((item) => ({
          label: item.name,
          value: String(item.id),
        })) || []
    );
  }, [alarmSettings?.surveillanceNameList]);

  const [userSelectedSurveillanceId, setUserSelectedSurveillanceId] = useState<string | undefined>(
    undefined,
  );
  const selectedSurveillanceId = userSelectedSurveillanceId ?? surveillanceNameList[0]?.value;

  const { data: selectedSurveillance } = useListAlertDetailQuery({
    periodGroupId: selectedSurveillanceId,
  });

  return (
    <div className="space-y-2">
      <H6 className="text-slate-900">{t("detail.alarmSettings.title")}</H6>
      <Card className="flex flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        {/* Monitoring Name Select */}
        <ASelect
          options={surveillanceNameList}
          placeholder={t("detail.alarmSettings.monitoringName")}
          label={t("detail.alarmSettings.monitoringName")}
          size="xl"
          value={selectedSurveillanceId}
          onChange={(val) => setUserSelectedSurveillanceId(String(val))}
        />

        {/* Alarm */}
        <div className="flex items-center gap-2 align-item">
          <Subtitle1 className="w-[150px] text-slate-900">
            {t("detail.alarmSettings.alarm")}
          </Subtitle1>
          <PointRenderCellDisplay
            text={mapPointAlertLevelI18n(selectedSurveillance?.alertId ?? null, t)}
            color={selectedSurveillance?.fontColor ?? ""}
            backColor={selectedSurveillance?.backColor ?? ""}
            isAlert
          />
        </div>

        <div className="flex w-full gap-4">
          <div className="flex flex-1 flex-col gap-2">
            <Subtitle1 className="min-h-[48px] text-slate-900">
              {t("detail.alarmSettings.upperLowerLimitSettings")}
            </Subtitle1>
            <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
              <div className="flex items-center gap-2">
                <Body2 className="w-32 text-slate-900">
                  {t("detail.alarmSettings.upperOccurrenceValue")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.maxGenerateValue ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-center gap-2">
                <Body2 className="w-32 text-slate-900">
                  {t("detail.alarmSettings.upperRecoveryValue")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.maxRestoreValue ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-center gap-2">
                <Body2 className="w-32 text-slate-900">
                  {t("detail.alarmSettings.lowerOccurrenceValue")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.minGenerateValue ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-center gap-2">
                <Body2 className="w-32 text-slate-900">
                  {t("detail.alarmSettings.lowerRecoveryValue")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.minRestoreValue ?? EMPTY_DATA}
                </Content1>
              </div>
            </Card>
          </div>

          {/* Demand Alarm Settings */}
          <div className="flex flex-1 flex-col gap-2">
            <Subtitle1 className="flex-1 text-slate-900">
              {t("detail.alarmSettings.demandAlarmSettings")}
            </Subtitle1>
            <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel1")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.alertLevel1 ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel2")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.alertLevel2 ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel3")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.alertLevel3 ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel4")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {selectedSurveillance?.alertLevel4 ?? EMPTY_DATA}
                </Content1>
              </div>
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};
