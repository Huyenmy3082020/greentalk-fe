import { useTranslation } from "react-i18next";

import { ASelect } from "@/components/atoms/a-select";
import { Body2, Content1, H6, Subtitle1, Subtitle2 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface AlarmSettingsProps {
  monitoringName?: string;
  alarm?: string;
  upperLimitSettings?: {
    upperOccurrenceValue?: string;
    upperRecoveryValue?: string;
    lowerOccurrenceValue?: string;
    lowerRecoveryValue?: string;
  };
  demandAlarmSettings?: {
    alarmLevel1?: string;
    alarmLevel2?: string;
    alarmLevel3?: string;
    alarmLevel4?: string;
  };
}

export const OPointDetailAlarmSettings = ({
  monitoringName,
  alarm,
  upperLimitSettings,
  demandAlarmSettings,
}: AlarmSettingsProps) => {
  const { t } = useTranslation("list");

  return (
    <div className="space-y-2">
      <H6 className="text-slate-900">{t("detail.alarmSettings.title")}</H6>
      <Card className="flex flex-col gap-3 rounded-2xl border-0 bg-white p-4">
        {/* Monitoring Name Select */}
        <ASelect
          defaultValue={monitoringName}
          options={[
            {
              label: "上下限監視_電流1",
              value: "1",
            },
          ]}
          placeholder={t("detail.alarmSettings.monitoringName")}
          label={t("detail.alarmSettings.monitoringName")}
          size="xl"
        />

        {/* Alarm */}
        <div className="flex items-start gap-2">
          <Subtitle1 className="w-[120px] text-slate-900">
            {t("detail.alarmSettings.alarm")}
          </Subtitle1>
          <Subtitle2 className="flex-1 text-secondary-foreground">{alarm || "―"}</Subtitle2>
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
                  {upperLimitSettings?.upperOccurrenceValue || "―"}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.upperRecoveryValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {upperLimitSettings?.upperRecoveryValue || "―"}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.lowerOccurrenceValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {upperLimitSettings?.lowerOccurrenceValue || "―"}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.lowerRecoveryValue")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {upperLimitSettings?.lowerRecoveryValue || "―"}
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
                  {demandAlarmSettings?.alarmLevel1 || "―"}
                </Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel2")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {demandAlarmSettings?.alarmLevel2 || "―"}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel3")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {demandAlarmSettings?.alarmLevel3 || "―"}
                </Subtitle1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-start gap-2">
                <Body2 className="w-24 text-slate-900">
                  {t("detail.alarmSettings.alarmLevel4")}
                </Body2>
                <Subtitle1 className="flex-1 text-secondary-foreground">
                  {demandAlarmSettings?.alarmLevel4 || "―"}
                </Subtitle1>
              </div>
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};
