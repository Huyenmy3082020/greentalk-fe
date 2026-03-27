// o-modal-control-input.tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  KEEP_LIMIT_TIME_MAX,
  MAX_SELECT_POINT,
  POINT_TYPE,
} from "./o-surveillance-control-default";
import { valueAoCheckValidation } from "./o-surveillance-control.helper";

import type {
  ControlInputErrors,
  ListAoEnum,
  SearchPoint,
  SurveillanceControlPoint,
} from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";

const DO_OPTIONS = [
  { label: "OFF", value: "0" },
  { label: "ON", value: "1" },
];

const KEEP_LIMIT_OPTIONS = Array.from({ length: KEEP_LIMIT_TIME_MAX }, (_, i) => ({
  label: String(i + 1),
  value: String(i + 1),
}));

interface OModalControlInputProps {
  selectedSearchPoint: SearchPoint;
  isRestoreFlg: boolean;
  currentPointsCount: number;
  aoValue: string;
  doValue: string;
  aoEnumValue: string;
  aoEnumList: ListAoEnum;
  selectedKeepTime: string;
  selectedLimitTime: string;
  onAoValueChange: (v: string) => void;
  onDoValueChange: (v: string) => void;
  onAoEnumValueChange: (v: string) => void;
  onKeepTimeChange: (v: string) => void;
  onLimitTimeChange: (v: string) => void;
  onAdd: (point: SurveillanceControlPoint) => void;
}

export const OModalControlInput = ({
  selectedSearchPoint,
  isRestoreFlg,
  currentPointsCount,
  aoValue,
  doValue,
  aoEnumValue,
  aoEnumList,
  selectedKeepTime,
  selectedLimitTime,
  onAoValueChange,
  onDoValueChange,
  onAoEnumValueChange,
  onKeepTimeChange,
  onLimitTimeChange,
  onAdd,
}: OModalControlInputProps) => {
  const { t } = useTranslation("surveillance-control");

  const [errors, setErrors] = useState<ControlInputErrors>({});

  const handleAoEnumChange = (v: string) => {
    setErrors((prev) => ({ ...prev, aoEnumValue: undefined }));
    onAoEnumValueChange(v);
  };

  const handleAoChange = (v: string) => {
    setErrors((prev) => ({ ...prev, aoValue: undefined }));
    onAoValueChange(v);
  };

  const handleDoChange = (v: string) => {
    setErrors((prev) => ({ ...prev, doValue: undefined }));
    onDoValueChange(v);
  };
  const handleAdd = () => {
    const { pointTypeNum } = selectedSearchPoint || {};
    const newErrors: ControlInputErrors = {};
    let ctlPointValue = "";
    let ctlPointRealValue = "";

    if (!selectedSearchPoint?.pointId) {
      notification.error(t("message.selectedSearchPoint"));
      return;
    }

    switch (pointTypeNum) {
      case POINT_TYPE.AO_ENUM:
        if (!aoEnumValue) {
          newErrors.aoEnumValue = t("message.selectValue");
        } else {
          ctlPointRealValue = aoEnumValue;
          ctlPointValue = aoEnumValue;
        }
        break;

      case POINT_TYPE.AO:
        if (!aoValue) {
          newErrors.aoValue = t("message.inputValue");
        } else if (valueAoCheckValidation(aoValue)) {
          newErrors.aoValue = t("message.inputAoValueInvalidNumber");
        } else {
          ctlPointRealValue = aoValue;
          ctlPointValue = selectedSearchPoint.unitName
            ? `${aoValue}${selectedSearchPoint.unitName}`
            : aoValue;
        }
        break;

      default: // DO
        if (!doValue) {
          newErrors.doValue = t("message.selectValue");
        } else {
          ctlPointRealValue = doValue;
          ctlPointValue = doValue === "0" ? "OFF" : "ON";
        }
        break;
    }

    if (currentPointsCount >= MAX_SELECT_POINT) {
      newErrors.maxPoint = t("message.maxPoint", { max: MAX_SELECT_POINT });
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onAdd({
      ctlSurveilanceId: "",
      ctlPointId: selectedSearchPoint.pointId,
      ctlPointName: selectedSearchPoint.pointName,
      ctlPointType: selectedSearchPoint.pointType,
      ctlPointValue,
      ctlPointRealType: pointTypeNum,
      ctlPointRealValue,
      ctlPointUnitName: selectedSearchPoint.unitName,
      ctlPointAuth: "1",
      ctlKeepTime: isRestoreFlg ? "" : selectedKeepTime,
      ctlLimitTime: isRestoreFlg ? "" : selectedLimitTime,
    });
  };

  const aoEnumOptions =
    aoEnumList?.map((item) => ({
      label: item,
      value: item,
    })) || [];

  return (
    <div className="flex flex-col gap-4 p-4 ">
      <div>
        {/* AO_ENUM */}
        {selectedSearchPoint?.pointTypeNum === POINT_TYPE.AO_ENUM && (
          <div>
            <ASelect
              id="aoEnumList"
              placeholder=""
              value={aoEnumValue}
              onChange={handleAoEnumChange}
              options={aoEnumOptions}
              size="xl"
              clearable
              disabled={!selectedSearchPoint}
              label={t("modal.selectionControlTitle")}
              className={errors.doValue && "border-red-500"}
              classNames={{
                label: errors.doValue && "text-red-500",
              }}
            />
            <AFieldError>{errors.aoEnumValue}</AFieldError>
          </div>
        )}
        {/* DO */}
        {selectedSearchPoint?.pointTypeNum !== POINT_TYPE.AO_ENUM &&
          selectedSearchPoint?.pointTypeNum !== POINT_TYPE.AO && (
            <div>
              <ASelect
                id="doList"
                placeholder=""
                value={doValue}
                onChange={handleDoChange}
                options={DO_OPTIONS}
                size="xl"
                clearable
                disabled={!selectedSearchPoint}
                label={t("modal.selectionControlTitle")}
                aria-invalid={errors.doValue}
                className={errors.doValue && "border-red-500"}
                classNames={{
                  label: errors.doValue && "text-red-500",
                }}
              />
              <AFieldError>{errors.doValue}</AFieldError>
            </div>
          )}
        {/* AO */}
        {selectedSearchPoint?.pointTypeNum === POINT_TYPE.AO && (
          <div>
            <div className="flex items-end gap-2">
              <AInput
                label={t("modal.selectionControlTitle")}
                maxLength={24}
                variant="xl"
                value={aoValue}
                onChange={(e) => handleAoChange(e.target.value)}
                disabled={!selectedSearchPoint}
                className={cn(errors.doValue && "border-red-500", " flex-1")}
                classNames={{
                  label: errors.doValue && "text-red-500",
                }}
              />
              {selectedSearchPoint?.unitName && (
                <Subtitle1 className=" h-11 flex items-center justify-center ">
                  {selectedSearchPoint?.unitName}
                </Subtitle1>
              )}
            </div>
            <AFieldError>{errors.aoValue}</AFieldError>
          </div>
        )}
      </div>

      {/* keepTime + limitTime  */}
      {!isRestoreFlg && (
        <>
          <div>
            <ASelect
              label={t("modal.keepTimeLabel")}
              id="keepTimeList"
              placeholder=""
              value={selectedKeepTime}
              onChange={onKeepTimeChange}
              options={KEEP_LIMIT_OPTIONS}
              size="xl"
              clearable
              disabled={!selectedSearchPoint}
            />
          </div>

          <div>
            <ASelect
              label={t("modal.limitTimeLabel")}
              id="limitTimeList"
              placeholder=""
              value={selectedLimitTime}
              onChange={onLimitTimeChange}
              options={KEEP_LIMIT_OPTIONS}
              size="xl"
              clearable
              disabled={!selectedSearchPoint}
            />
          </div>
        </>
      )}

      <AFieldError>{errors.maxPoint}</AFieldError>

      <AButton className="w-full  mt-1" onClick={handleAdd}>
        {t("actions.addControl")}
      </AButton>
    </div>
  );
};
