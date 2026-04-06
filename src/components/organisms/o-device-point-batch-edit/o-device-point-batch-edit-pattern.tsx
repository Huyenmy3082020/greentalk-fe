import { PlusIcon } from "lucide-react";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";
import { getDevicePointPatternOptions } from "./o-device-point-batch-edit.helper";

import type {
  DevicePointBatchEditFormData,
  DevicePointBatchEditPatternFormData,
} from "./o-device-point-batch-edit.schema";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { notification } from "@/lib/notification";

export const ODevicePointBatchEditPattern = () => {
  const { t } = useTranslation("device-batch");

  const { formPattern, applyDevicePattern } = useDevicePointBatchEditContext();
  const { getValues: getTableValues } = useFormContext<DevicePointBatchEditFormData>();

  const patternOptions = React.useMemo(() => {
    return getDevicePointPatternOptions(t);
  }, [t]);

  const handlePatternSubmit = (values: DevicePointBatchEditPatternFormData) => {
    const allPoints = getTableValues("points");
    const hasCheckedRows = allPoints.some((p) =>
      p.pointId === null ? p.makeChecked : p.updateChecked,
    );

    if (!hasCheckedRows) {
      notification.error(t("alerts.noPointSelected"));
      return;
    }

    applyDevicePattern(values.deviceName, values.pattern);
  };
  return (
    <div className="space-y-2">
      <Subtitle1>{t("pointNamePattern")}</Subtitle1>
      <form id="pattern-form" onSubmit={formPattern.handleSubmit(handlePatternSubmit)}>
        <Card className="py-4 border-none">
          <CardContent className="px-4 flex gap-4 items-center">
            <Controller
              name="deviceName"
              control={formPattern.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <AInput
                    {...field}
                    label={t("deviceName")}
                    placeholder={t("deviceName")}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
            <PlusIcon className="size-10 text-foreground" />
            <Controller
              name="pattern"
              control={formPattern.control}
              render={({ field }) => (
                <AField>
                  <ASelect
                    {...field}
                    label={t("pattern")}
                    placeholder={t("pattern")}
                    options={patternOptions}
                  />
                </AField>
              )}
            />
          </CardContent>
          <CardFooter className="justify-end">
            <AButton form="pattern-form" variant="default" type="submit">
              {t("patternApply")}
            </AButton>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
};
