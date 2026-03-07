"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { GraphicFormData } from "./o-graphic-edit-screnn-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASwitch } from "@/components/atoms/a-switch";
import { Body2 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useSaveGraphicMutation } from "@/services/hooks/use-graphic";

interface Props {
  form: UseFormReturn<GraphicFormData>;
}

export const OGraphicEditForm = ({ form }: Props) => {
  const { t } = useTranslation("graphic");
  const { saveGraphic } = useSaveGraphicMutation();

  return (
    <Card className="py-4 border-none">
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
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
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
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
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
                  checked={String(field.value) === "1"}
                  onCheckedChange={(checked) => {
                    const value = checked ? "1" : "0";
                    field.onChange(value);
                    saveGraphic({ displayFlg: String(value) });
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
