import { Controller, type UseFormReturn } from "react-hook-form";

import type { PointInfoEditFormData } from "../schema";

import { ABadge } from "@/components/atoms/a-badge";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const DevicePointForm = ({ form }: Props) => {
  const devicesInfo: Record<string, { deviceMakerName: string; deviceProductName: string }> = {
    "2": {
      deviceMakerName: "セイコーインスツル株式会社",
      deviceProductName: "(920MHz)電力計ノード(SW-4260-1100)",
    },
    "3": {
      deviceMakerName: "Panasonic",
      deviceProductName: "FP0R(AFP0RC14MRS)",
    },
    "4": {
      deviceMakerName: "株式会社 エム・システム技研",
      deviceProductName: "リモートI/O（Do16点）(R7E-DC16A)",
    },
    "5": {
      deviceMakerName: "株式会社コンテック",
      deviceProductName: "SolarViewCompact(SV-CPT-MC310)",
    },
  };

  const deviceId = form.watch("deviceId");
  return (
    <Card className="py-4">
      <CardContent className="px-4 space-y-6">
        <FieldGroup className="gap-4">
          <Controller
            name="deviceId"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="deviceId"
                  label="デバイス名称"
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={field.onChange}
                  options={[
                    {
                      value: "2",
                      label: "テスト電力計",
                    },
                    {
                      value: "3",
                      label: "panasonicリモートIO",
                    },
                    {
                      value: "4",
                      label: "エムシステムDo",
                    },
                    {
                      value: "5",
                      label: "ソーラービューテスト",
                    },
                  ]}
                />
              </AField>
            )}
          />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Body1 className="w-[150px]">デバイス:</Body1>
              <Body1>{devicesInfo[deviceId]?.deviceMakerName}</Body1>
            </div>
            <div className="flex gap-2">
              <Body1 className="w-[150px]">デバイス機器(型番):</Body1>
              <Body1>{devicesInfo[deviceId]?.deviceProductName}</Body1>
            </div>
          </div>
        </FieldGroup>
        <FieldGroup className="gap-4">
          <Controller
            name="deviceName"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="deviceName"
                  label="デバイス名称"
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={field.onChange}
                  options={[
                    {
                      value: "1",
                      label: "P1-P2間電圧",
                    },
                    {
                      value: "2",
                      label: "P2-P3間電圧",
                    },
                    {
                      value: "3",
                      label: "I1電流",
                    },
                    {
                      value: "4",
                      label: "I2電流",
                    },
                    {
                      value: "5",
                      label: "有効電力",
                    },
                    {
                      value: "6",
                      label: "力率",
                    },
                    {
                      value: "7",
                      label: "周波数",
                    },
                    {
                      value: "8",
                      label: "積算電力量",
                    },
                    {
                      value: "9",
                      label: "ステータス",
                    },
                  ]}
                />
              </AField>
            )}
          />
          <div className="space-y-2">
            <div className="flex gap-2">
              <Body1 className="w-[120px]">ポイント種別</Body1>
              <ABadge
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                Ai
              </ABadge>
            </div>
            <div className="flex gap-2">
              <Body1 className="w-[120px]">単位</Body1>
              <ABadge
                variant="outline"
                className="border-primary bg-green-100 rounded-[4px] text-primary px-2 py-1"
              >
                V
              </ABadge>
            </div>
          </div>
        </FieldGroup>
        <FieldGroup className="flex-row items-center">
          <Body1>表示設定</Body1>
          <div className="grid grid-cols-2 gap-4 w-max">
            <Controller
              name="deviceIntegerNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                  <AInput
                    required
                    id="deviceIntegerNumber"
                    label="整数"
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
            <Controller
              name="deviceDecimalNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1  w-[110px]">
                  <AInput
                    required
                    id="deviceDecimalNumber"
                    label="小数"
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
          </div>
        </FieldGroup>
      </CardContent>
    </Card>
  );
};
