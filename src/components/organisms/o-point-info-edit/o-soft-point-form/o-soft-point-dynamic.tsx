import { padStart } from "lodash-es";
import { PlusCircleIcon, Trash2Icon } from "lucide-react";
import React from "react";
import { Controller, useFieldArray, useWatch, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { AScrollArea } from "@/components/atoms/a-scroll-area";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { Subtitle2 } from "@/components/atoms/a-typography";
import { FieldGroup } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useAnalogPointListQuery, usePulsePointListQuery } from "@/services/hooks";
import { PoinInfoSignOption, SoftPointType, type PointInfo } from "@/types";

interface Props {
  form: UseFormReturn<PointInfo>;
  isEditing?: boolean;
}
export const OSoftPointDynamic = ({ form }: Props) => {
  const { t } = useTranslation("point-info-edit");
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "calcPoints",
    rules: {
      minLength: 1,
      maxLength: 20,
    },
  });
  const [pointType] = useWatch({
    control: form.control,
    name: ["pointType"],
  });

  const { data: pulsePointList, isLoading: isPushPointLoading } = usePulsePointListQuery({
    options: {
      enabled: pointType === SoftPointType.PI,
    },
  });

  const { data: analogPointList, isLoading: isAnalogPointLoading } = useAnalogPointListQuery({
    options: {
      enabled: pointType === SoftPointType.AI,
    },
  });

  const pulsePointOptions = React.useMemo(() => {
    if (!pulsePointList || pulsePointList?.length === 0) return [];
    return pulsePointList?.map((item) => ({
      value: String(item.pointId),
      label: item.pointName,
    }));
  }, [pulsePointList]);

  const analogPointOptions = React.useMemo(() => {
    if (!analogPointList || analogPointList?.length === 0) return [];
    return analogPointList?.map((item) => ({
      value: String(item.pointId),
      label: item.pointName,
    }));
  }, [analogPointList]);

  const handleAppend = () => {
    append({
      pointId: null,
      sign: "1",
      coefficient: "0",
    });
  };

  const handleRemove = (index: number) => {
    remove(index);
  };

  return (
    <FieldGroup className={cn("border-l px-2")}>
      <AScrollArea
        style={fields.length >= 5 ? { maxHeight: `${fields.length * 78}px` } : undefined}
      >
        {fields.map((field, index, fieldArray) => {
          return (
            <div key={field.id} className="flex items-center gap-2 mb-6">
              <Subtitle2>{`${padStart(String(index + 1), 2, "0")}.`}</Subtitle2>
              <div className="flex-1 grid grid-cols-12 gap-4">
                <Controller
                  name={`calcPoints.${index}.pointId`}
                  control={form.control}
                  render={({ field, fieldState }) => {
                    return (
                      <AField data-invalid={fieldState.invalid} className="col-span-5">
                        {pointType === SoftPointType.PI ? (
                          <ASelect
                            required
                            id={`calcPoints.${index}.pointId`}
                            label={t("fields.pointNameCalc")}
                            placeholder={t("fields.pointNameCalc")}
                            name={field.name}
                            autoFillValue
                            value={field?.value}
                            aria-invalid={fieldState.invalid}
                            onChange={(value: string) => {
                              field.onChange(Number(value));
                            }}
                            options={pulsePointOptions}
                            disabled={isPushPointLoading}
                          />
                        ) : (
                          <ASelect
                            required
                            id={`calcPoints.${index}.pointId`}
                            label={t("fields.pointNameCalc")}
                            placeholder={t("fields.pointNameCalc")}
                            name={field.name}
                            autoFillValue
                            value={field?.value}
                            aria-invalid={fieldState.invalid}
                            onChange={(value: string) => {
                              field.onChange(Number(value));
                            }}
                            options={analogPointOptions}
                            disabled={isAnalogPointLoading}
                          />
                        )}
                      </AField>
                    );
                  }}
                />
                <Controller
                  name={`calcPoints.${index}.sign`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <AField data-invalid={fieldState.invalid} className="col-span-3">
                      <ASelect
                        required
                        id={`calcPoints.${index}.sign`}
                        label={t("fields.sign")}
                        placeholder={t("fields.sign")}
                        value={field.value}
                        name={field.name}
                        aria-invalid={fieldState.invalid}
                        onChange={field.onChange}
                        options={PoinInfoSignOption}
                      />
                    </AField>
                  )}
                />
                <Controller
                  name={`calcPoints.${index}.coefficient`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <AField data-invalid={fieldState.invalid} className="col-span-4 gap-1">
                      <AInput
                        required
                        name={field.name}
                        id={`calcPoints.${index}.coefficient`}
                        label={t("fields.coefficient")}
                        placeholder={t("fields.coefficient")}
                        value={field.value}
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
              </div>
              <AButton
                type="button"
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(index);
                }}
                className={cn({
                  hidden: fieldArray.length === 1,
                })}
              >
                <Trash2Icon className="size-5 text-destructive" />
              </AButton>
            </div>
          );
        })}
        <div
          className={cn("flex justify-center mt-6", {
            hidden: fields.length >= 20,
          })}
        >
          <AButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              handleAppend();
            }}
          >
            <PlusCircleIcon className="size-5 text-primary" />
          </AButton>
        </div>
      </AScrollArea>
    </FieldGroup>
  );
};
