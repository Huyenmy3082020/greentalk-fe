import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { PointInfo, PointInfoProperties } from "@/types";

import { AField } from "@/components/atoms/a-field";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { FieldGroup } from "@/components/ui/field";
import { FUNCTION_VARIABLE_COUNT_DYNAMIC } from "@/lib/constants";
import { useFunctionVariablesListQuery } from "@/services/hooks";
import { usePointPropertiesListQueries } from "@/services/hooks/use-point";

interface Props {
  form: UseFormReturn<PointInfo>;
}
export const OSoftPointFixed = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");

  const [functionType, dataTypeNumber, functionVariableCount] = useWatch({
    control: form.control,
    name: ["functionType", "dataTypeNumber", "functionVariableCount"],
  });

  const { data: functionVariablesList } = useFunctionVariablesListQuery({
    params: {
      functionType: functionType ?? 0,
    },
    options: {
      enabled:
        !isNaN(dataTypeNumber) &&
        !!functionType &&
        functionVariableCount !== FUNCTION_VARIABLE_COUNT_DYNAMIC,
    },
  });

  const pointPropertiesListQueries = usePointPropertiesListQueries({
    functionVariablesList,
    options: {
      enabled: !!functionVariablesList && functionVariablesList.length > 0,
    },
  });

  const handleChange = (
    value: string,
    index: number,
    option?: ASelectOption<PointInfoProperties>,
  ) => {
    if (option) {
      form.setValue(`functionVariables.${index}.functionVariableValue`, Number(value));
      form.setValue(`calcPoints.${index}.pointId`, String(option.pointId));
      form.setValue(`calcPoints.${index}.sign`, "1");
      form.setValue(`calcPoints.${index}.coefficient`, "0");
    }
  };

  return (
    <FieldGroup className="grid grid-cols-2 gap-2">
      {functionVariablesList?.map((functionVariable, index) => {
        const options = pointPropertiesListQueries[index]?.data?.map((item) => ({
          ...item,
          value: String(item.pointId),
          label: item.pointName,
        }));
        return (
          <Controller
            key={functionVariable.functionVariableNumber}
            name={`functionVariables.${index}.functionVariableValue`}
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <ASelect
                  required
                  id={`functionVariables.${index}.functionVariableValue`}
                  label={t(`fields.${functionVariable.functionVariableName}`)}
                  placeholder={t(`fields.${functionVariable.functionVariableName}`)}
                  name={field.name}
                  value={field?.value}
                  autoFillValue
                  aria-invalid={fieldState.invalid}
                  onChange={(value: string, option?: ASelectOption<PointInfoProperties>) => {
                    handleChange(value, index, option);
                  }}
                  options={options}
                />
              </AField>
            )}
          />
        );
      })}
    </FieldGroup>
  );
};
