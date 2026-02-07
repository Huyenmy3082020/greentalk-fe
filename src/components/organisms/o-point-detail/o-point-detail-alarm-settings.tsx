import { useTranslation } from "react-i18next";

import { mapPointAlertLevelI18n } from "../o-point-list/o-point-list-helper";

import type { PointAlarmSettings } from "@/types";

import { ASelect } from "@/components/atoms/a-select";
import { Body2, Content1, H6, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/configs";

interface AlarmSettingsProps {
  alarmSettings?: PointAlarmSettings | null;
}

export const OPointDetailAlarmSettings = ({ alarmSettings }: AlarmSettingsProps) => {
  const { t } = useTranslation("list");

  const surveillanceNameList =
    alarmSettings?.surveillanceNameList
      ?.filter((item) => item?.id)
      ?.map((item) => ({
        label: item.name,
        value: String(item.id),
      })) || [];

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
          value={surveillanceNameList.map((item) => item.value)[0]}
        />

        {/* Alarm */}
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.alarmSettings.alarm")}
          </Subtitle1>
          <Subtitle2 className="flex-1 text-secondary-foreground">
            {mapPointAlertLevelI18n(alarmSettings?.currentAlert || null, t)}
            {/* {alarmSettings?.currentAlert ?? TABLE_CONFIG.cellEmpty} */}
          </Subtitle2>
        </div>

        {/* Upper/Lower Limit and Demand Alarm Settings */}
        <div className="flex w-full gap-4">
          {/* Upper/Lower Limit Settings */}
          <div className="flex flex-1 flex-col gap-2">
            <Subtitle1 className="flex-1 text-slate-900">
              {t("detail.alarmSettings.upperLowerLimitSettings")}
            </Subtitle1>
            <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
              <div className="flex items-center gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.upperOccurrenceValue")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.upperGenerate ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.upperRecoveryValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.upperRestore ?? EMPTY_DATA}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.lowerOccurrenceValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.lowerGenerate ?? EMPTY_DATA}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.lowerRecoveryValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.lowerRestore ?? EMPTY_DATA}
                </Subtitle1>
              </div>
            </Card>
          </div>

          {/* Demand Alarm Settings */}
          <div className="flex flex-1 flex-col gap-2">
            <Subtitle1 className="flex-1 text-slate-900">
              {t("detail.alarmSettings.demandAlarmSettings")}
            </Subtitle1>
            <Card className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-none">
              <div className="flex items-center gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel1")}
                </Body2>
                <Content1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.level1 ?? EMPTY_DATA}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel2")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.level2 ?? EMPTY_DATA}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel3")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.level3 ?? EMPTY_DATA}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel4")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {alarmSettings?.level4 ?? EMPTY_DATA}
                </Subtitle1>
              </div>
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};
