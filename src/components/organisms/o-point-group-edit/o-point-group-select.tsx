import clsx from "clsx";
import React, { useEffect } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AField } from "@/components/atoms/a-field";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { usePointGroupMainGroupsQuery, usePointGroupUpperGroupsQuery } from "@/services/hooks";
import {
  GroupTypeValue,
  PointGroupEditMod,
  type PointGroupEditModType,
  type PointGroupFormData,
} from "@/types";

interface OPointGroupParentSelectProps {
  form: UseFormReturn<PointGroupFormData>;
  disabled: boolean;
  mode: PointGroupEditModType;
}

export const OPointGroupParentSelect = ({ form, disabled, mode }: OPointGroupParentSelectProps) => {
  const { t } = useTranslation("point-group");
  const { data: mainGroups } = usePointGroupMainGroupsQuery();

  const mainGroupId = form.watch("mainGroupId");
  const groupType = form.watch("groupType");

  const { data: upperGroups } = usePointGroupUpperGroupsQuery(
    {
      mainGroupId: mainGroupId ? +mainGroupId : undefined,
      create: mode === PointGroupEditMod.register ? true : false,
    },
    !!mainGroupId,
  );

  /** Map main groups from API to select options */
  const groupOptions = React.useMemo(
    () =>
      mainGroups.map((group) => ({
        label: group.name,
        value: String(group.id),
      })),
    [mainGroups],
  );

  const defaultMainGroupId = React.useMemo(
    () => String(mainGroups.find((item) => item.id === 0)?.id ?? 0),
    [mainGroups],
  );

  useEffect(() => {
    if (upperGroups?.length && mode === PointGroupEditMod.register) {
      form.setValue("parentGroupId", String(upperGroups[0].id ?? 0));
    }
  }, [upperGroups, form, mode]);

  useEffect(() => {
    if (
      groupType === GroupTypeValue.main &&
      mainGroupId !== defaultMainGroupId &&
      mode === PointGroupEditMod.register
    ) {
      form.setValue("mainGroupId", defaultMainGroupId);
    }
  }, [groupType, mainGroupId, defaultMainGroupId, form, mode]);

  /** Map main groups from API to select options */
  const upperGroupsOptions = React.useMemo(
    () =>
      upperGroups.map((group) => ({
        label: group.name,
        value: String(group.id),
      })),
    [upperGroups],
  );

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
              options={groupOptions}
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
              options={upperGroupsOptions}
            />
          </AField>
        )}
      />
    </div>
  );
};
