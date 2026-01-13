"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import type { AlarmSettings, EmailAlarmConfig } from "@/types";

import { Body2 } from "@/components/atoms/a-typography";
import { MEmailAlarmConfig } from "@/components/molecules/m-email-alarm-config";
import { Switch } from "@/components/ui/switch";

export const OAlarmSettingsTab = () => {
  const { t } = useTranslation("account");

  const [settings, setSettings] = React.useState<AlarmSettings>({
    popupEnabled: true,
    emailConfigs: [
      {
        email: "tanakajiro@email.com",
        startTime: "08:00",
        endTime: "15:00",
        daysOfWeek: [1, 4, 6],
      },
      {
        email: "tanaka.sato@greentalk.jp",
        startTime: "08:00",
        endTime: "15:00",
        daysOfWeek: [1, 4, 6],
      },
      { email: "info@greentalk.jp", startTime: "08:00", endTime: "15:00", daysOfWeek: [1, 4, 6] },
    ],
  });

  const handleEmailConfigChange = (index: number, config: EmailAlarmConfig) => {
    const newConfigs = [...settings.emailConfigs];
    newConfigs[index] = config;
    setSettings({ ...settings, emailConfigs: newConfigs });
  };

  return (
    <div className="py-8 flex flex-col gap-6">
      {/* Toggle row */}
      <div className="flex items-center gap-2">
        <Body2 className="text-gray-400">{t("alarmSettings.popupToggle")}</Body2>
        <Switch
          checked={settings.popupEnabled}
          onCheckedChange={(checked) => setSettings({ ...settings, popupEnabled: checked })}
          className={`
            h-5 w-[33px] border border-primary bg-white
            data-[state=checked]:bg-white data-[state=unchecked]:bg-white
            [&_[data-slot=switch-thumb]]:bg-primary
            [&_[data-slot=switch-thumb]]:size-4
            [&_[data-slot=switch-thumb]]:data-[state=checked]:translate-x-[13px]
            [&_[data-slot=switch-thumb]]:data-[state=unchecked]:translate-x-[1px]
          `}
        />
      </div>

      {/* Email blocks */}
      <div className="flex flex-col gap-8">
        <MEmailAlarmConfig
          title={t("alarmSettings.emailSection.title1")}
          config={settings.emailConfigs[0]}
          onChange={(config) => handleEmailConfigChange(0, config)}
          number={1}
        />

        <MEmailAlarmConfig
          title={t("alarmSettings.emailSection.title2")}
          config={settings.emailConfigs[1]}
          onChange={(config) => handleEmailConfigChange(1, config)}
          number={2}
        />

        <MEmailAlarmConfig
          title={t("alarmSettings.emailSection.title3")}
          config={settings.emailConfigs[2]}
          onChange={(config) => handleEmailConfigChange(2, config)}
          number={3}
        />
      </div>
    </div>
  );
};
