import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointGroupFormData } from "@/types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ATextarea } from "@/components/atoms/a-textarea";
import { Subtitle1 } from "@/components/atoms/a-typography";

interface Props {
  form: UseFormReturn<PointGroupFormData>;
}

export const OPointGroupBasicFields = ({ form }: Props) => {
  const { t } = useTranslation("point-group");

  return (
    <>
      <Controller
        name="groupType"
        control={form.control}
        render={({ field }) => (
          <AField className="grid grid-cols-[120px_1fr]">
            <Subtitle1>{t("fields.groupType")} :</Subtitle1>
            <ARadioGroup
              value={field.value}
              onValueChange={field.onChange}
              items={[
                { id: "main", value: "main", label: t("fields.mainGroup") },
                { id: "sub", value: "sub", label: t("fields.subGroup") },
              ]}
              className="grid-cols-2 gap-6 w-max!"
            />
          </AField>
        )}
      />

      <Controller
        name="groupName"
        control={form.control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            <AInput
              required
              label={t("fields.groupName")}
              value={field.value}
              onChange={field.onChange}
            />
            {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
          </AField>
        )}
      />

      <Controller
        name="groupDescription"
        control={form.control}
        render={({ field }) => (
          <AField>
            <ATextarea
              placeholder={t("fields.groupDescription")}
              label={t("fields.groupDescription")}
              rows={4}
              value={field.value}
              onChange={field.onChange}
            />
          </AField>
        )}
      />
    </>
  );
};
