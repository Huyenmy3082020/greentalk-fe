import React from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { DevicePointForm } from "./o-device-point-form";
import { pointInfoEditSchema, type PointInfoEditFormData } from "./o-point-info-edit-schema";
import { SoftPointForm } from "./o-soft-point-form";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useI18nForm } from "@/hooks";

export const OPointInfoEditForm = () => {
  const { t } = useTranslation("point-info-edit");
  const schema = React.useMemo(() => pointInfoEditSchema(t), [t]);

  const form = useI18nForm<PointInfoEditFormData>({
    schema,
    defaultValues: {
      // Base
      pointName: "",
      pointStatusType: "0",
      pointStatus: "0",
      //
      deviceId: "2",
      deviceDataId: "1",
      deviceIntegerNumber: 5,
      deviceDecimalNumber: 1,
    },
  });

  console.log("errors", form.formState.errors);
  const onSubmit = (data: PointInfoEditFormData) => {
    console.log("data", data);
  };

  const pointStatusType = form.watch("pointStatusType");

  return (
    <form id="point-info-edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Card className="py-4 ">
        <CardContent className="px-4">
          <FieldGroup className="gap-4">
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
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={[
                      {
                        value: "0",
                        label: t("fields.devicePoint"),
                      },
                      {
                        value: "1",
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
                      className="grid-cols-2 gap-[26px] w-max!"
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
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
      {/**
       * Render UI by pointStatusType field
       * pointStatusType = "0" | "1"
       * */}
      <React.Activity mode={pointStatusType === "0" ? "visible" : "hidden"}>
        <DevicePointForm form={form} />
      </React.Activity>
      <React.Activity mode={pointStatusType === "1" ? "visible" : "hidden"}>
        <SoftPointForm form={form} />
      </React.Activity>
    </form>
  );
};
