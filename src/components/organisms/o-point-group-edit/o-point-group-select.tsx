import clsx from "clsx";
import React, { useEffect } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { DetailRow } from "./o-detail-row ";

import { AField, AFieldError } from "@/components/atoms/a-field";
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
  pointGroupId?: string;
  canEdit: boolean;
}

export const OPointGroupParentSelect = ({
  form,
  disabled,
  mode,
  pointGroupId,
  canEdit,
}: OPointGroupParentSelectProps) => {
  const { t } = useTranslation("point-group");

  const mainGroupId = form.watch("mainGroupId");
  const parentGroupId = form.watch("parentGroupId");
  const groupTypeValue = form.watch("groupType");
  const { data: mainGroups } = usePointGroupMainGroupsQuery({
    create: mode === PointGroupEditMod.REGISTER ? true : false,
    groupId: pointGroupId ? Number(pointGroupId) : undefined,
  });
  const { data: upperGroups } = usePointGroupUpperGroupsQuery(
    {
      mainGroupId: mainGroupId ? +mainGroupId : undefined,
      create: mode === PointGroupEditMod.REGISTER ? true : false,
      groupId: pointGroupId ? Number(pointGroupId) : undefined,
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
    if (upperGroups?.length && !parentGroupId) {
      form.setValue("parentGroupId", String(upperGroups[0].id ?? 0));
    }
  }, [upperGroups, form, parentGroupId]);

  useEffect(() => {
    if (!mainGroupId) {
      form.setValue("mainGroupId", defaultMainGroupId);
    }
  }, [mainGroupId, defaultMainGroupId, form]);

  /** Map main groups from API to select options */
  const upperGroupsOptions = React.useMemo(
    () =>
      upperGroups.map((group) => ({
        label: group.name,
        value: String(group.id),
      })),
    [upperGroups],
  );

  if (!canEdit) {
    if (groupTypeValue === GroupTypeValue.MAIN) return <></>;
    return (
      <>
        <DetailRow
          label={`${t("fields.mainGroup")}:`}
          value={
            form.watch("mainGroupId") &&
            groupOptions.find((item) => item.value === form.watch("mainGroupId"))?.label
          }
        />
        <DetailRow
          label={`${t("fields.parentGroup")}:`}
          value={
            form.watch("parentGroupId") &&
            upperGroupsOptions.find((item) => item.value === parentGroupId)?.label
          }
          showDivider={false}
        />
      </>
    );
  }
  return (
    <div
      className={clsx(
        "grid grid-cols-2 gap-12 transition-opacity",
        disabled && "opacity-40 pointer-events-none",
      )}
    >
      <Controller
        name="mainGroupId"
        disabled={!canEdit}
        control={form.control}
        render={({ field, fieldState }) => (
          <AField>
            <ASelect
              id="mainGroupId"
              label={t("fields.mainGroup")}
              value={field.value}
              onChange={(value) => {
                form.setValue("parentGroupId", null);
                field.onChange(value);
              }}
              disabled={disabled || !canEdit}
              placeholder={t("fields.mainGroupIdPlaceholder")}
              options={groupOptions}
            />
            {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
          </AField>
        )}
      />

      <Controller
        name="parentGroupId"
        control={form.control}
        render={({ field, fieldState }) => (
          <AField>
            <ASelect
              id="parentGroupId"
              label={t("fields.parentGroup")}
              value={field.value}
              onChange={field.onChange}
              disabled={disabled || !canEdit}
              placeholder={t("fields.parentGroupIdPlaceholder")}
              options={upperGroupsOptions}
            />
            {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
          </AField>
        )}
      />
    </div>
  );
};
