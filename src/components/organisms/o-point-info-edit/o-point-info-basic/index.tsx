import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { getDefaultPoinInfo } from "../o-point-info-edit.helper";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { PointInfoStatus, type PointInfo, type PointInfoStatusType } from "@/types";

interface OPointInfoBasicProps {
  form: UseFormReturn<PointInfo>;
  isEditing: boolean;
}

export const OPointInfoBasic = ({ form, isEditing }: OPointInfoBasicProps) => {
  const { t } = useTranslation("point-info-edit");

  const handleTypeChange = (type: PointInfoStatusType) => {
    const data = getDefaultPoinInfo(type);
    const pointName = form.getValues("pointName");
    const pointStatus = form.getValues("pointStatus");
    form.reset({
      ...data,
      pointName,
      pointStatus,
    } as PointInfo);
  };
  return (
    <Card className="py-4 ">
      <CardContent className="px-4">
        <FieldGroup className="gap-4">
          {isEditing && (
            <Controller
              name="pointId"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <AInput
                    required
                    id="pointId"
                    name={field.name}
                    label={t("fields.pointId")}
                    placeholder={t("fields.pointId")}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    disabled
                  />
                </AField>
              )}
            />
          )}
          <Controller
            name="pointStatusType"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  name={field.name}
                  id="pointStatusType"
                  label={t("fields.pointType")}
                  placeholder={t("fields.pointType")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string) => {
                    const nValue = Number(value);
                    field.onChange(Number(nValue));
                    if (!isEditing) handleTypeChange(Number(nValue) as PointInfoStatusType);
                  }}
                  disabled={isEditing}
                  options={[
                    {
                      value: String(PointInfoStatus.DEVICE),
                      label: t("fields.devicePoint"),
                    },
                    {
                      value: String(PointInfoStatus.SOFT),
                      label: t("fields.softPoint"),
                    },
                  ]}
                />
              </AField>
            )}
          />
          <div className="grid grid-cols-2 gap-12">
            <Controller
              name="pointName"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1">
                  <AInput
                    required
                    id="pointName"
                    name={field.name}
                    label={t("fields.pointName")}
                    placeholder={t("fields.pointName")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
            <Controller
              name="pointStatus"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-2.5">
                  <Subtitle1>{t("fields.pointStatus")}:</Subtitle1>
                  <ARadioGroup
                    className="flex flex-wrap gap-x-[26px]"
                    name={field.name}
                    value={String(field.value)}
                    onValueChange={(value: string) => {
                      field.onChange(Number(value));
                    }}
                    items={[
                      {
                        id: "0",
                        value: "0",
                        label: t("fields.pointStatusNormal"),
                      },
                      {
                        id: "1",
                        value: "1",
                        label: t("fields.pointStatusDetached"),
                      },
                    ]}
                  />
                </AField>
              )}
            />
          </div>
        </FieldGroup>
      </CardContent>
    </Card>
  );
};
