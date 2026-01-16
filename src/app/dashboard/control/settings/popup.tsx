"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { Content1, H2, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ControlSettingsPopupPage() {
  const { t } = useTranslation("control-settings-popup");
  const [settingValue, setSettingValue] = React.useState("ON");

  const settingValueOptions = [
    { value: "ON", label: "ON" },
    { value: "OFF", label: "OFF" },
  ];

  const handleClose = () => {
    window.close();
  };

  const handleExecute = () => {
    // TODO: Handle execute control
  };

  return (
    <div className="h-full min-h-screen bg-white p-8">
      <div className="mx-auto max-w-2xl">
        {/* Title */}
        <H2 className="mb-6">{t("title")}</H2>

        <div className="flex flex-col gap-8">
          {/* Section 1: Control Point Information */}
          <div className="flex flex-col gap-2">
            <H6>{t("sections.controlPointInfo.title")}</H6>
            <Card className="flex flex-col gap-4 rounded-lg border-0 bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.controlPointInfo.pointId")}
                </Subtitle1>
                <Content1 className="text-right text-secondary-foreground">1</Content1>
              </div>
              <Separator className="bg-gray-200" />
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.controlPointInfo.pointName")}
                </Subtitle1>
                <Content1 className="text-right text-secondary-foreground">テストDo</Content1>
              </div>
            </Card>
          </div>

          {/* Section 2: Setting Information */}
          <div className="flex flex-col gap-2">
            <H6>{t("sections.settingInfo.title")}</H6>
            <Card className="flex flex-col gap-4 rounded-lg border-0 bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.settingInfo.currentValue")}
                </Subtitle1>
                <Content1 className="text-right text-secondary-foreground">ON</Content1>
              </div>
              <ASelect
                label={t("sections.settingInfo.afterControl")}
                value={settingValue}
                onChange={(value) => setSettingValue(value)}
                options={settingValueOptions}
                className="w-full"
                classNames={{
                  label: "bg-gray-50!",
                }}
              />
            </Card>
          </div>

          {/* Section 3: Control Information */}
          <div className="flex flex-col gap-2">
            <H6>{t("sections.controlInfo.title")}</H6>
            <Card className="flex flex-col gap-0 rounded-lg border-0 p-0">
              <CardHeader className="grid grid-cols-2 grid-rows-1 gap-4 bg-gray-100 px-4 py-2.5 rounded-t-[4px]">
                <Subtitle1>{t("sections.controlInfo.controlResult")}</Subtitle1>
                <Subtitle1>{t("sections.controlInfo.remarks")}</Subtitle1>
              </CardHeader>
              <CardContent className="grid grid-cols-2 px-4 py-3 bg-slate-50 rounded-b-[4px]">
                <div />
              </CardContent>
              {/* Empty area for control results table */}
            </Card>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="mt-8 flex justify-end gap-3">
          <AButton
            type="button"
            variant="outline"
            onClick={handleClose}
            className="border-gray-600 bg-slate-50 px-6 hover:bg-gray-100"
          >
            {t("buttons.close")}
          </AButton>
          <AButton type="button" onClick={handleExecute}>
            {t("buttons.executeControl")}
          </AButton>
        </div>
      </div>
    </div>
  );
}
