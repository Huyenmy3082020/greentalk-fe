import { padStart } from "lodash-es";
import { PlusCircleIcon, Trash2Icon } from "lucide-react";
import { Controller, useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointInfoEditFormData } from "../o-point-info-edit-schema";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle2 } from "@/components/atoms/a-typography";
import { FieldGroup } from "@/components/ui/field";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const CalculationSettings = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "calcPoints",
  });
  return (
    <FieldGroup className="max-h-56 border-l pl-2 py-2.5 overflow-y-auto">
      {fields.map((field, index) => {
        return (
          <div key={field.id} className="flex items-center gap-2">
            <Subtitle2>{`${padStart(String(index + 1))}.`}</Subtitle2>
            <div className="flex-1 flex gap-4">
              <Controller
                name={`calcPoints.${index}.pointId`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid}>
                    <ASelect
                      required
                      id={`calcPoints.${index}.pointId`}
                      label={t("fields.pointNameCalc")}
                      value={field.value}
                      aria-invalid={fieldState.invalid}
                      onChange={field.onChange}
                      options={[]}
                    />
                  </AField>
                )}
              />
              <Controller
                name={`calcPoints.${index}.sign`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid} className="max-w-[96px]">
                    <ASelect
                      required
                      id={`calcPoints.${index}.sign`}
                      label={t("fields.sign")}
                      value={field.value}
                      aria-invalid={fieldState.invalid}
                      onChange={field.onChange}
                      options={[
                        {
                          label: "+",
                          value: "1",
                        },
                        {
                          label: "-",
                          value: "-1",
                        },
                      ]}
                    />
                  </AField>
                )}
              />
              <Controller
                name={`calcPoints.${index}.coefficient`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <AField data-invalid={fieldState.invalid} className="gap-1">
                    <AInput
                      type="number"
                      required
                      id={`calcPoints.${index}.coefficient`}
                      label={t("fields.coefficient")}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                  </AField>
                )}
              />
            </div>
            <AButton variant="ghost" size="icon" onClick={() => remove(index)}>
              <Trash2Icon className="size-5 text-destructive" />
            </AButton>
          </div>
        );
      })}
      <div className="flex justify-center">
        <AButton
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => append({ pointId: "0", sign: "1", coefficient: 0 })}
        >
          <PlusCircleIcon className="size-5 text-primary" />
        </AButton>
      </div>
    </FieldGroup>
  );
};
