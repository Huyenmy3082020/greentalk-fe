import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ATextarea } from "@/components/atoms/a-textarea";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";

interface Props {
  isUpdate: boolean;
  form: UseFormReturn<CyclePatternEditForm>;
}
export const OCyclePatternEditRegistration = ({ form, isUpdate }: Props) => {
  const { t } = useTranslation("cycle-pattern-edit");

  return (
    <div className="space-y-2">
      <H6>{isUpdate ? t("form.updateTitle") : t("form.title")}</H6>
      <Card className="py-4 border-none">
        <CardContent className="px-4 flex flex-col">
          <FieldGroup className="gap-4">
            {isUpdate && (
              <Controller
                name="cyclePatternId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <AInput
                      disabled
                      id="cyclePatternId"
                      name={field.name}
                      label={t("form.id.label")}
                      placeholder={t("form.id.placeholder")}
                      value={field.value}
                      onChange={field.onChange}
                      maxLength={16}
                    />
                    {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                  </AField>
                )}
              />
            )}
            <Controller
              name="cyclePatternName"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <AInput
                    id="cyclePatternName"
                    name={field.name}
                    label={t("form.name.label")}
                    placeholder={t("form.name.placeholder")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                    maxLength={16}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
            <Controller
              name="note"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ATextarea
                    id="note"
                    name={field.name}
                    aria-invalid={fieldState.invalid}
                    label={t("form.description.label")}
                    placeholder={t("form.description.placeholder")}
                    className="resize-none"
                    value={field.value}
                    onChange={field.onChange}
                    maxLength={50}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
};
