import React from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CalculationSettings } from "./calculation-settings";

import type { PointInfoEditFormData } from "../o-point-info-edit-schema";
import type { DataType, PointType, Unit } from "@/types";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useDataTypeQuery, usePointTypeListQuery, useUnitListQuery } from "@/services/hooks";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const SoftPointForm = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");

  /**
   * Get data type list
   * @description: Data type list is used to display the data type options in the select component
   * @param {Function} onSuccess - The success callback function, the data type list will be set to the form
   * @returns {DataType[]} Data type list
   * @returns {boolean} Data type loading
   */
  const { data: dataTypeList, isLoading: isDataTypeLoading } = useDataTypeQuery({
    onSuccess: React.useCallback(
      (data: DataType[]) => {
        form.setValue("dataTypeNumber", data[0]?.dataTypeNumber);
      },
      [form],
    ),
  });

  const dataTypeOptions = dataTypeList?.map((dataType) => ({
    ...dataType,
    value: String(dataType.dataTypeNumber),
    label: dataType.dataTypeName,
  }));

  const { data: pointTypeList, isLoading: isPointTypeLoading } = usePointTypeListQuery({
    onSuccess: React.useCallback(
      (data: PointType[]) => {
        form.setValue("pointType", data[0]?.pointTypeId);
      },
      [form],
    ),
  });

  const pointTypeOptions = pointTypeList?.map((pointType: PointType) => ({
    ...pointType,
    value: String(pointType.pointTypeId),
    label: pointType.pointTypeName,
  }));

  /**
   * Get unit list
   * @description: Unit list is used to display the unit options in the select component
   * @param {Function} onSuccess - The success callback function, the unit list will be set to the form
   * @returns {Unit[]} Unit list
   * @returns {boolean} Unit loading
   */
  const { data: unitList, isLoading: isUnitLoading } = useUnitListQuery({
    onSuccess: React.useCallback(
      (data: Unit[]) => {
        form.setValue("unitName", data[0]?.unitName);
        form.setValue("unitId", data[0]?.unitId);
      },
      [form],
    ),
  });

  const unitOptions = unitList?.map((unit: Unit) => ({
    ...unit,
    value: String(unit.unitId),
    label: unit.unitName,
  }));

  return (
    <Card className="py-4">
      <CardContent className="px-4 space-y-6">
        {/* Section 1 */}
        <FieldGroup className="gap-4">
          <div className="grid grid-cols-3 gap-4">
            <Controller
              name="dataTypeNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="dataTypeNumber"
                    label={t("fields.dataType")}
                    value={String(field?.value)}
                    aria-invalid={fieldState.invalid}
                    onChange={(value: string) => {
                      field.onChange(Number(value));
                    }}
                    options={dataTypeOptions}
                    disabled={isDataTypeLoading}
                  />
                </AField>
              )}
            />
            <Controller
              name="pointType"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="pointType"
                    label={t("fields.pointTypeLabel")}
                    value={String(field.value)}
                    aria-invalid={fieldState.invalid}
                    onChange={(value: string, option?: ASelectOption<PointType>) => {
                      field.onChange(Number(value));
                      if (option) {
                        form.setValue("pointType", option.pointTypeId);
                      }
                    }}
                    options={pointTypeOptions}
                    disabled={isPointTypeLoading}
                  />
                </AField>
              )}
            />
            <Controller
              name="unitId"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="unitId"
                    label={t("fields.unit")}
                    value={String(field.value)}
                    aria-invalid={fieldState.invalid}
                    onChange={(value: string, option?: ASelectOption<Unit>) => {
                      field.onChange(Number(value));
                      if (option) {
                        form.setValue("unitName", option.unitName);
                      }
                    }}
                    options={unitOptions}
                    disabled={isUnitLoading}
                  />
                </AField>
              )}
            />
          </div>
        </FieldGroup>
        {/* Section 2 */}
        <FieldGroup className="flex-row items-center">
          <Body1>{t("fields.displaySettings")}</Body1>
          <div className="grid grid-cols-2 gap-4 w-max">
            <Controller
              name="softIntegerNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                  <AInput
                    required
                    id="softIntegerNumber"
                    label={t("fields.integer")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
            <Controller
              name="softDecimalNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1  w-[110px]">
                  <AInput
                    required
                    id="softDecimalNumber"
                    label={t("fields.decimal")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
          </div>
        </FieldGroup>
        {/* Section 3 */}
        <FieldGroup>
          <div className="grid grid-cols-2 gap-2">
            <Controller
              name="functionType"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="functionType"
                    label={t("fields.calcSettings")}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={[]}
                    classNames={{
                      wrapper: "mt-2.5",
                    }}
                  />
                </AField>
              )}
            />
            <CalculationSettings form={form} />
          </div>
        </FieldGroup>
        {/* Section 4 */}
        <FieldGroup>
          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="calcOrder"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1">
                  <AInput
                    required
                    id="calcOrder"
                    label={t("fields.calcOrder")}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              )}
            />
            <Controller
              name="calcInterval"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="calcInterval"
                    label={t("fields.calcInterval")}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={[]}
                  />
                </AField>
              )}
            />
          </div>
        </FieldGroup>
      </CardContent>
    </Card>
  );
};
