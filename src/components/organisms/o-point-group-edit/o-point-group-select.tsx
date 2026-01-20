import clsx from "clsx";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointGroupFormData } from "@/types";

import { AField } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select";

interface OPointGroupParentSelectProps {
  form: UseFormReturn<PointGroupFormData>;
  disabled: boolean;
}

export const OPointGroupParentSelect = ({ form, disabled }: OPointGroupParentSelectProps) => {
  const { t } = useTranslation("point-group");

  return (
    <div
      className={clsx(
        "grid grid-cols-2 gap-12 transition-opacity",
        disabled && "opacity-40 pointer-events-none",
      )}
    >
      <Controller
        name="mainGroupId"
        control={form.control}
        render={({ field }) => (
          <AField>
            <ASelect
              id="mainGroupId"
              label={t("fields.mainGroup")}
              value={field.value}
              onChange={field.onChange}
              disabled={disabled}
              placeholder={t("fields.mainGroupIdPlaceholder")}
              options={[
                { value: "1", label: "デフォルトグループ" },
                { value: "2", label: "グループA" },
              ]}
            />
          </AField>
        )}
      />

      <Controller
        name="parentGroupId"
        control={form.control}
        render={({ field }) => (
          <AField>
            <ASelect
              id="parentGroupId"
              label={t("fields.parentGroup")}
              value={field.value}
              onChange={field.onChange}
              disabled={disabled}
              placeholder={t("fields.parentGroupIdPlaceholder")}
              options={[
                { value: "1", label: "デフォルトグループ" },
                { value: "2", label: "サブグループB" },
              ]}
            />
          </AField>
        )}
      />
    </div>
  );
};
