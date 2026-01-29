import React from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { OSoftPointDynamic } from "./o-soft-point-dynamic";
import { OSoftPointFixed } from "./o-soft-point-fixed";
import { OSoftPointStartingTime } from "./o-soft-point-starting-time";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Body1 } from "@/components/atoms/a-typography";
import { FieldGroup } from "@/components/ui/field";
import { FUNCTION_VARIABLE_COUNT_DYNAMIC } from "@/lib/constants";
import { useDataTypeQuery, useFunctionTypeListQuery, useUnitListQuery } from "@/services/hooks";
import {
  SoftPointType,
  SoftPointTypeOptions,
  type FunctionType,
  type PointInfo,
  type Unit,
} from "@/types";

interface Props {
  form: UseFormReturn<PointInfo>;
  isEditing: boolean;
}
export const SoftPointForm = ({ form, isEditing }: Props) => {
  const { t } = useTranslation("point-info-edit");

  const [functionVariableCount, dataTypeNumber, functionType, samplingFlag, unitId, pointType] =
    useWatch({
      control: form.control,
      name: [
        "functionVariableCount",
        "dataTypeNumber",
        "functionType",
        "samplingFlag",
        "unitId",
        "pointType",
      ],
    });

  const { data: dataTypeList, isLoading: isDataTypeLoading } = useDataTypeQuery({});
  const { data: functionTypeList, isLoading: isFunctionTypeLoading } = useFunctionTypeListQuery({
    params: {
      dataTypeNumber,
    },
    options: {
      enabled: !isNaN(dataTypeNumber),
    },
  });

  const { data: unitList, isLoading: isUnitLoading } = useUnitListQuery({});

  const dataTypeOptions = React.useMemo(
    () =>
      dataTypeList.map((dataType) => ({
        ...dataType,
        value: String(dataType.dataTypeNumber),
        label: dataType.dataTypeName,
      })),
    [dataTypeList],
  );

  const functionTypeOptions = React.useMemo(() => {
    if (!functionTypeList || functionTypeList?.length === 0) return [];
    return functionTypeList?.map((functionType) => ({
      ...functionType,
      value: String(functionType.functionType),
      label: functionType.functionName,
    }));
  }, [functionTypeList]);

  const unitOptions = React.useMemo(
    () =>
      unitList.map((unit) => ({
        ...unit,
        value: String(unit?.unitId ?? ""),
        label: unit?.unitName ?? "ー",
      })),
    [unitList],
  );

  const calcIntervalOptions = [
    {
      value: "15",
      label: t("timeUnitWithValue.secondWithValue", { value: 15, ns: "common" }),
    },
    {
      value: "30",
      label: t("timeUnitWithValue.secondWithValue", { value: 30, ns: "common" }),
    },
    {
      value: "60",
      label: t("timeUnitWithValue.minuteWithValue", { value: 1, ns: "common" }),
    },
    {
      value: "300",
      label: t("timeUnitWithValue.minuteWithValue", { value: 5, ns: "common" }),
    },
    {
      value: "600",
      label: t("timeUnitWithValue.minuteWithValue", { value: 10, ns: "common" }),
    },
  ];

  const handleDataTypeChange = React.useCallback(
    (value: string) => {
      form.setValue("dataTypeNumber", Number(value));
      form.setValue("functionType", null);
    },
    [form],
  );

  const handleFunctionTypeChange = React.useCallback(
    (value: string, option?: ASelectOption<FunctionType>) => {
      if (option) {
        form.setValue("functionType", Number(value));
        form.setValue("functionName", option?.functionName);
        form.setValue("functionVariableCount", option.functionVariableCount);
        form.setValue("functionVariableNumber", option.functionVariableCount);
        if (option.functionVariableCount !== FUNCTION_VARIABLE_COUNT_DYNAMIC) {
          form.setValue("pointType", Number(SoftPointType.AI));
        }
      }
    },
    [form],
  );

  const handleUnitChange = React.useCallback(
    (value: string, option?: ASelectOption<Unit>) => {
      form.setValue("unitId", Number(value));
      if (option) {
        form.setValue("unitName", option.unitName);
      }
    },
    [form],
  );

  React.useEffect(() => {
    if (isEditing && unitId && unitOptions.length > 0) {
      const selectedOption = unitOptions.find((opt) => opt?.unitId === unitId);
      if (selectedOption) {
        handleUnitChange(String(selectedOption.unitId), selectedOption as ASelectOption<Unit>);
      }
    }
  }, [unitId, unitOptions, isEditing, handleUnitChange]);

  React.useEffect(() => {
    if (isEditing && dataTypeNumber && dataTypeOptions.length > 0) {
      const selectedOption = dataTypeOptions.find((opt) => opt?.dataTypeNumber === dataTypeNumber);
      if (selectedOption) {
        handleDataTypeChange(String(selectedOption.dataTypeNumber));
      }
    }
  }, [dataTypeNumber, dataTypeOptions, isEditing, handleDataTypeChange]);

  React.useEffect(() => {
    if (isEditing && functionType && functionTypeOptions.length > 0) {
      const selectedOption = functionTypeOptions.find((opt) => opt?.functionType === functionType);
      if (selectedOption) {
        handleFunctionTypeChange(
          String(selectedOption.functionType),
          selectedOption as ASelectOption<FunctionType>,
        );
      }
    }
  }, [functionType, functionTypeOptions, isEditing, handleFunctionTypeChange]);

  React.useEffect(() => {
    if (!isEditing) {
      form.setValue("calcPoints", [
        {
          pointId: null,
          sign: "1",
          coefficient: "0",
        },
      ]);
    }
  }, [form, isEditing, pointType, dataTypeNumber, functionVariableCount]);

  return (
    <div className="space-y-6">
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
                  placeholder={t("fields.dataType")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  autoFillValue
                  onChange={handleDataTypeChange}
                  options={dataTypeOptions}
                  disabled={isEditing || isDataTypeLoading}
                />
              </AField>
            )}
          />
          <Controller
            name="pointType"
            control={form.control}
            defaultValue={SoftPointType.AI}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="pointType"
                  label={t("fields.pointTypeLabel")}
                  placeholder={t("fields.pointTypeLabel")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string) => {
                    field.onChange(Number(value));
                  }}
                  options={SoftPointTypeOptions}
                  disabled={functionVariableCount !== FUNCTION_VARIABLE_COUNT_DYNAMIC || isEditing}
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
                  placeholder={t("fields.unit")}
                  value={field?.value}
                  aria-invalid={fieldState.invalid}
                  autoFillValue
                  onChange={handleUnitChange}
                  options={unitOptions}
                  disabled={isUnitLoading}
                />
              </AField>
            )}
          />
        </div>
      </FieldGroup>
      {/* Section 2 */}
      <FieldGroup className="flex-row items-start">
        <Body1 className="mt-[15px]">{t("fields.displaySettings")}</Body1>
        <div className="grid grid-cols-2 gap-4 w-max">
          <Controller
            name="softIntegerNumber"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid} className="gap-1 w-[110px]">
                <AInput
                  type="number"
                  required
                  id="softIntegerNumber"
                  label={t("fields.integer")}
                  value={field?.value}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const value = e.target.value;
                    field.onChange(value);
                  }}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
              </AField>
            )}
          />
          <Controller
            name="softDecimalNumber"
            control={form.control}
            render={({ field, fieldState }) => {
              return (
                <AField data-invalid={fieldState.invalid} className="gap-1  w-[110px]">
                  <AInput
                    type="number"
                    required
                    name={field?.name}
                    id="softDecimalNumber"
                    label={t("fields.decimal")}
                    value={field?.value}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value;
                      field.onChange(value);
                    }}
                    aria-invalid={fieldState.invalid}
                  />

                  {fieldState.error && <AFieldError>{fieldState.error.message}</AFieldError>}
                </AField>
              );
            }}
          />
        </div>
      </FieldGroup>
      {/* Section 3 */}
      <FieldGroup>
        <div className="grid grid-cols-1 @4xl:grid-cols-2 gap-2">
          <Controller
            name="functionType"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id="functionType"
                  label={t("fields.calcSettings")}
                  placeholder={t("fields.calcSettings")}
                  name={field.name}
                  autoFillValue
                  value={field?.value}
                  aria-invalid={fieldState.invalid}
                  onChange={handleFunctionTypeChange}
                  options={functionTypeOptions}
                  disabled={isFunctionTypeLoading || isDataTypeLoading}
                />
              </AField>
            )}
          />
          {functionVariableCount !== FUNCTION_VARIABLE_COUNT_DYNAMIC ? (
            <OSoftPointFixed form={form} />
          ) : (
            <OSoftPointDynamic form={form} isEditing={isEditing} />
          )}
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
                  type="number"
                  required
                  id="calcOrder"
                  label={t("fields.calcOrder")}
                  placeholder={t("fields.calcOrder")}
                  name={field.name}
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
                  placeholder={t("fields.calcInterval")}
                  name={field.name}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string) => {
                    field.onChange(value);
                    if (samplingFlag === "1") {
                      const intervalValue = Number(value);

                      if (intervalValue <= 60) {
                        form.setValue("startingMinute", undefined);
                        form.setValue("startingSecond", "0");
                      } else {
                        form.setValue("startingMinute", "0");
                        form.setValue("startingSecond", "0");
                      }
                    }
                  }}
                  options={calcIntervalOptions}
                  disabled={isEditing}
                />
              </AField>
            )}
          />
        </div>
      </FieldGroup>
      <OSoftPointStartingTime form={form} />
    </div>
  );
};
