import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { DetailRow } from "./o-detail-row ";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ATextarea } from "@/components/atoms/a-textarea";
import { Content1, Subtitle1 } from "@/components/atoms/a-typography";
import {
  GroupTypeValue,
  PointGroupEditMod,
  type PointGroupEditModType,
  type PointGroupFormData,
} from "@/types";

interface Props {
  form: UseFormReturn<PointGroupFormData>;
  mode: PointGroupEditModType;
  pointGroupId?: string;
  isPointMainDefault: boolean;
  canEdit: boolean;
}

export const OPointGroupBasicFields = ({
  form,
  mode,
  pointGroupId,
  isPointMainDefault,
  canEdit,
}: Props) => {
  const { t } = useTranslation("point-group");
  const groupTypeValue = form.watch("groupType");
  /** Maps groupType value to its display label */
  const groupTypeLabel =
    groupTypeValue === GroupTypeValue.MAIN ? t("fields.mainGroupLabel") : t("fields.subGroup");

  if (!canEdit) {
    const groupDescription = form.watch("groupDescription");

    return (
      <>
        <DetailRow label={`${t("groupId")}:`} value={pointGroupId} />
        <DetailRow label={`${t("fields.groupType")}:`} value={groupTypeLabel} />
        <DetailRow label={`${t("fields.groupName")}:`} value={form.watch("groupName")} />

        <div className="grid grid-cols-[156px_1fr] items-start gap-x-2">
          <Subtitle1 className="font-semibold">{`${t("fields.groupDescription")}:`}</Subtitle1>

          <div className="max-h-32 overflow-y-auto py-2">
            <Subtitle1 className="whitespace-pre-line break-words">{groupDescription}</Subtitle1>
          </div>
        </div>

        {groupTypeValue === GroupTypeValue.SUB && <div className="border-t" />}
      </>
    );
  }

  return (
    <>
      {mode === PointGroupEditMod.EDIT && (
        <div className="flex gap-8">
          <Subtitle1>{t("groupId")}:</Subtitle1>
          <Content1>{pointGroupId}</Content1>
        </div>
      )}
      {pointGroupId && isPointMainDefault ? (
        <div className="flex items-center gap-8">
          <Subtitle1>{t("fields.groupType")}:</Subtitle1>
          <Content1>{groupTypeLabel}</Content1>
        </div>
      ) : (
        <Controller
          name="groupType"
          control={form.control}
          render={({ field }) => (
            <AField className="grid grid-cols-[120px_1fr]">
              <Subtitle1>{t("fields.groupType")} :</Subtitle1>
              <ARadioGroup
                disabled={!canEdit}
                value={field.value}
                onValueChange={field.onChange}
                items={[
                  {
                    id: GroupTypeValue.MAIN,
                    value: GroupTypeValue.MAIN,
                    label: t("fields.mainGroupLabel"),
                  },
                  {
                    id: GroupTypeValue.SUB,
                    value: GroupTypeValue.SUB,
                    label: t("fields.subGroup"),
                  },
                ]}
                className="grid-cols-2 gap-6 w-max!"
              />
            </AField>
          )}
        />
      )}
      {/* )} */}

      <Controller
        name="groupName"
        control={form.control}
        render={({ field, fieldState }) => (
          <AField data-invalid={fieldState.invalid}>
            <AInput
              {...field}
              disabled={!canEdit}
              required
              placeholder={t("fields.groupName")}
              label={t("fields.groupName")}
              value={field.value}
              onChange={field.onChange}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
          </AField>
        )}
      />

      <Controller
        name="groupDescription"
        control={form.control}
        render={({ field, fieldState }) => (
          <AField>
            <ATextarea
              {...field}
              disabled={!canEdit}
              placeholder={t("fields.groupDescription")}
              label={t("fields.groupDescription")}
              rows={4}
              value={field.value}
              onChange={field.onChange}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
          </AField>
        )}
      />
    </>
  );
};
