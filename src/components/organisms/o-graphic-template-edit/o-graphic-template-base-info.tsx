import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { imageSizeModeOptions } from "./o-graphic-template-edit-default";
import { OGraphicTemplateFormRow } from "./o-graphic-template-form-row";

import type { TemplateFormValues } from "./o-graphic-template-edit-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

export const OGraphicTemplateBaseInfo = ({
  templateId,
  isTemplateDeleteFlag,
}: {
  templateId: string;
  isTemplateDeleteFlag: boolean;
}) => {
  const { control, trigger, watch } = useFormContext<TemplateFormValues>();

  const { t } = useTranslation("graphic-template");
  const [imageSizeMode, imageWidth, imageHeight] = useWatch({
    control: control,
    name: ["imageSizeMode", "imageWidth", "imageHeight"],
  });
  console.log("imageSizeMode", imageWidth, imageHeight);

  return (
    <Card className="p-0">
      <CardContent className="p-4 space-y-3">
        {templateId && (
          <OGraphicTemplateFormRow label={t("templateEdit.templateId")}>
            <Subtitle1>{templateId}</Subtitle1>
          </OGraphicTemplateFormRow>
        )}

        <OGraphicTemplateFormRow label={t("templateEdit.templateName")}>
          <Controller
            name="templateName"
            control={control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  disabled={isTemplateDeleteFlag}
                  {...field}
                  placeholder={t("templateEdit.templateName")}
                  label={t("templateEdit.templateName")}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
            )}
          />
        </OGraphicTemplateFormRow>

        <OGraphicTemplateFormRow label={t("templateEdit.imageSize")} showDivider={false}>
          <div className="flex flex-1 gap-4 items-center flex-wrap">
            <div>
              <Controller
                name="imageSizeMode"
                control={control}
                render={({ field }) => (
                  <AField>
                    <ARadioGroup
                      disabled={isTemplateDeleteFlag}
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value === "0") {
                          trigger(["imageWidth", "imageHeight"]);
                        }
                        if (watch("imageWidth")) {
                          trigger(["imageWidth"]);
                        }
                        if (watch("imageHeight")) {
                          trigger(["imageHeight"]);
                        }
                      }}
                      items={imageSizeModeOptions(t)}
                      className="flex gap-4                                                                                  xl:gap-12"
                    />
                  </AField>
                )}
              />
            </div>
            <div className="flex gap-2">
              <Controller
                name="imageWidth"
                disabled={imageSizeMode === "0"}
                control={control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <AInput
                      {...field}
                      className="w-[150px]"
                      placeholder={t("templateEdit.width")}
                      label={t("templateEdit.width")}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && (
                      <AFieldError className="!w-[150px]">{fieldState.error.message}</AFieldError>
                    )}
                  </AField>
                )}
              />

              <Controller
                name="imageHeight"
                control={control}
                disabled={imageSizeMode === "0"}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <AInput
                      {...field}
                      className="w-[150px]"
                      placeholder={t("templateEdit.height")}
                      label={t("templateEdit.height")}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && (
                      <AFieldError className="!w-[150px]">{fieldState.error.message}</AFieldError>
                    )}
                  </AField>
                )}
              />
            </div>
          </div>
        </OGraphicTemplateFormRow>
      </CardContent>
    </Card>
  );
};
