"use client";

import { useQueryStates } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H2, H6, Subtitle1 } from "@/components/atoms/a-typography";
import {
  mapControlIndividualDecimalLimit,
  mapResultIndividual,
  mapSettingValueIndividual,
} from "@/components/organisms/o-point-detail/o-point-detail-individual-helper";
import { AfterControlField } from "@/components/organisms/o-point-detail/o-point-detail-individual-render-after-control";
import { settingValueSchema } from "@/components/organisms/o-point-detail/o-point-detail-individual-schema";
import { Card, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { searchParams } from "@/lib/configs";
import {
  useListControlIndividualMutations,
  useListControlIndividualQuery,
} from "@/services/hooks/use-list-points";
import { PointType } from "@/types";

export default function ControlSettingsPopupPage() {
  const { t } = useTranslation("control-settings-popup");

  const [settingValue, setSettingValue] = React.useState("");

  const [error, setError] = React.useState<string | undefined>();

  const [params] = useQueryStates(searchParams);

  const { data } = useListControlIndividualQuery({
    pointId: Number(params.id),
  });

  const aoEnumOptions = data?.aoEnumItems;

  const handleClose = () => {
    window.close();
  };

  const { update, isSuccess, isError, messageError } = useListControlIndividualMutations();
  const validateSettingValue = (val: string) => {
    if (data?.pointTypeName !== PointType.AO) {
      setError(undefined);
      return true;
    }

    const result = settingValueSchema(
      t,
      Number(data?.significantL),
      Number(data?.significantR),
    ).safeParse(val);

    if (!result.success) {
      setError(result.error.issues[0].message);
      return false;
    }

    setError(undefined);
    return true;
  };

  const handleExecute = () => {
    const isValid = validateSettingValue(settingValue);

    if (!isValid) {
      return;
    }
    update({
      pointId: Number(params.id),
      settingValue,
      pointTypeName: data?.pointTypeName || "",
      significantL: data?.significantL || "",
      significantR: data?.significantR || "",
      value: data?.unitName || "",
    });
  };
  const handleChange = (val: string) => {
    setSettingValue(val);
    validateSettingValue(val);
  };

  console.log("aasd", messageError);
  return (
    <div className="h-full min-h-screen bg-white p-8">
      <div className="mx-auto max-w-2xl">
        <H2 className="mb-6">{t("title")}</H2>

        <div className="flex flex-col gap-8">
          {/* ===== Section 1 ===== */}
          <div className="flex flex-col gap-2">
            <H6>{t("sections.controlPointInfo.title")}</H6>
            <Card className="flex flex-col gap-4 rounded-lg border-0 bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.controlPointInfo.pointId")}
                </Subtitle1>
                <Content1>{data?.pointId}</Content1>
              </div>
              <Separator />
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.controlPointInfo.pointName")}
                </Subtitle1>
                <Content1>{data?.pointName}</Content1>
              </div>
            </Card>
          </div>

          {/* ===== Section 2 ===== */}
          <div className="flex flex-col gap-2">
            <H6>{t("sections.settingInfo.title")}</H6>
            <Card className="flex flex-col gap-4 rounded-lg border-0 bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <Subtitle1 className="w-[140px]">
                  {t("sections.settingInfo.currentValue")}
                </Subtitle1>
                <Content1>
                  {mapSettingValueIndividual(
                    data?.pointTypeName || "",
                    data?.currentValueName || "",
                    data?.unitName || "",
                  )}
                </Content1>
              </div>

              <AfterControlField
                pointTypeName={data?.pointTypeName}
                settingValue={settingValue}
                setSettingValue={handleChange}
                aoEnumOptions={aoEnumOptions}
                error={error}
                t={t}
                unit={data?.unitName}
              />
            </Card>
          </div>

          <div className="flex flex-col text-sm">
            <H6 className="text-base">{t("sections.controlInfo.title")}</H6>

            <Card className="rounded-md border-0 p-0 mt-[2px]">
              <CardHeader className="grid grid-cols-2 gap-x-4 bg-gray-100 px-3 py-2">
                <div className="flex flex-col gap-1">
                  <Subtitle1 className="text-sm">
                    {t("sections.controlInfo.controlResult")}
                  </Subtitle1>
                  <Content1 className="text-base">
                    {mapResultIndividual(isSuccess, isError, t)}
                  </Content1>
                </div>

                <div className="flex flex-col gap-1">
                  <Subtitle1 className="text-sm">{t("sections.controlInfo.remarks")}</Subtitle1>
                  <Content1 className="text-sm text-gray-700">
                    {messageError ||
                      mapControlIndividualDecimalLimit(
                        data?.significantL || "",
                        data?.significantR || "",
                        t,
                        data?.pointTypeName || "",
                      )}
                  </Content1>
                </div>
              </CardHeader>
            </Card>
          </div>
        </div>

        {/* ===== Footer ===== */}
        <div className="mt-8 flex justify-end gap-3">
          <AButton variant="outline" onClick={handleClose}>
            {t("buttons.close")}
          </AButton>
          <AButton onClick={handleExecute}>{t("buttons.executeControl")}</AButton>
        </div>
      </div>
    </div>
  );
}
