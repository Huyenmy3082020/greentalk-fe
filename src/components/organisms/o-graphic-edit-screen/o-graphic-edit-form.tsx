"use client";

import { useEffect } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDebounceCallback } from "usehooks-ts";

import type { GraphicFormData } from "./o-graphic-edit-screnn-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASwitch } from "@/components/atoms/a-switch";
import { Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useRegisterGraphicMutation } from "@/services/hooks/use-graphic";

interface Props {
  form: UseFormReturn<GraphicFormData>;
  graphicId: number;
}
export const OGraphicEditForm = ({ form, graphicId }: Props) => {
  const { t, i18n } = useTranslation("graphic");

  const { create } = useRegisterGraphicMutation();
  const debounceMs = 1000;
  useEffect(() => {
    if (Object.keys(form.formState.errors).length > 0) {
      void form.trigger();
    }
  }, [i18n.language, form]);
  const debouncedCreate = useDebounceCallback(
    (data: { graphicId: number; graphicName: string; sortNo: number; displayFlg: string }) => {
      create(data);
    },
    debounceMs,
  );
  const handleChange = async (name: keyof GraphicFormData, value: any) => {
    form.setValue(name, value);
    const isValid = await form.trigger();

    if (!isValid) return;

    const values = form.getValues();
    const popupValue = name === "popupEnabled" ? value : values.popupEnabled;
    debouncedCreate({
      graphicId,
      graphicName: name === "graphicName" ? value : values.graphicName,
      sortNo: Number(name === "displayOrder" ? value : values.displayOrder),
      displayFlg: popupValue ? "0" : "1",
    });
  };

  return (
    <Card className="py-4 border-none shadow-none ">
      <CardContent className="px-4 flex flex-col">
        <FieldGroup className="gap-4">
          {/* Graphic Name */}
          <Controller
            name="graphicName"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  id="graphicName"
                  label={t("editScreen.graphicName")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value);
                    handleChange("graphicName", value);
                  }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {/* Display Order */}
          <Controller
            name="displayOrder"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  id="displayOrder"
                  label={t("editScreen.displayOrder")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value);
                    handleChange("displayOrder", value);
                  }}
                />
                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          {/* Popup Enabled */}
          <Controller
            name="popupEnabled"
            control={form.control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Body2>{t("editScreen.popupEnabled")}</Body2>

                <ASwitch
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    handleChange("popupEnabled", checked);
                  }}
                />
              </div>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
};
