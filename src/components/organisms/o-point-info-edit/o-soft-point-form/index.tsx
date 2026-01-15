import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { CalculationSettings } from "./calculation-settings";

import type { PointInfoEditFormData } from "../o-point-info-edit-schema";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { useDataTypeQuery, useUnitQuery } from "@/services/hooks";

interface Props {
  form: UseFormReturn<PointInfoEditFormData>;
}
export const SoftPointForm = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");

  const { data: dataTypeList } = useDataTypeQuery();
  const { data: unitList } = useUnitQuery();

  const dataTypeOptions = dataTypeList.map((dataType) => ({
    value: dataType.dataTypeNumber,
    label: dataType.dataTypeName,
  }));

  const unitOptions = unitList.map((unit) => ({
    value: unit.unitId,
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
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={dataTypeOptions}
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
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={[]}
                  />
                </AField>
              )}
            />
            <Controller
              name="softUnit"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <ASelect
                    required
                    id="softUnit"
                    label={t("fields.unit")}
                    value={field.value}
                    aria-invalid={fieldState.invalid}
                    onChange={field.onChange}
                    options={unitOptions}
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
              name="deviceIntegerNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                  <AInput
                    required
                    id="deviceIntegerNumber"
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
              name="deviceDecimalNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid} className="gap-1  w-[110px]">
                  <AInput
                    required
                    id="deviceDecimalNumber"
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
