// o-modal-control-input.tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  KEEP_LIMIT_TIME_MAX,
  MAX_SELECT_POINT,
  POINT_TYPE,
} from "./o-surveillance-control-default";

import type { AoEnumItem, SearchPoint, SurveillanceControlPoint } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

// ---- Options cố định ----
const DO_OPTIONS = [
  { label: "OFF", value: "0" },
  { label: "ON", value: "1" },
];

const KEEP_LIMIT_OPTIONS = Array.from({ length: KEEP_LIMIT_TIME_MAX }, (_, i) => ({
  label: String(i + 1),
  value: String(i + 1),
}));

// ---- Error state ----
interface ControlInputErrors {
  aoEnumValue?: string;
  aoValue?: string;
  doValue?: string;
  maxPoint?: string;
  selectedSearchPoint?: string;
}

interface OModalControlInputProps {
  selectedSearchPoint: SearchPoint;
  isRestoreFlg: boolean;
  currentPointsCount: number;
  aoValue: string;
  doValue: string;
  aoEnumValue: string;
  aoEnumList: AoEnumItem[];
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

  // ---- Clear lỗi khi user thay đổi giá trị ----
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
  // ---- Validate + Add ----
  const handleAdd = () => {
    const { pointTypeNum } = selectedSearchPoint || {};
    const newErrors: ControlInputErrors = {};
    let ctlPointValue = "";
    let ctlPointRealValue = "";
    if (!selectedSearchPoint?.pointId) {
      newErrors.selectedSearchPoint = t("message.selectedSearchPoint");
      setErrors(newErrors);
      return;
    }
    if (pointTypeNum === POINT_TYPE.AO_ENUM) {
      if (!aoEnumValue) {
        newErrors.aoEnumValue = t("message.selectValue");
      } else {
        ctlPointRealValue = aoEnumValue;
        ctlPointValue = aoEnumValue ?? "";
      }
    } else if (pointTypeNum === POINT_TYPE.AO) {
      if (!aoValue) {
        newErrors.aoValue = t("message.inputValue");
      } else {
        ctlPointRealValue = aoValue;
        ctlPointValue = selectedSearchPoint.unitName
          ? aoValue + selectedSearchPoint.unitName
          : aoValue;
      }
    } else {
      if (!doValue) {
        newErrors.doValue = t("message.selectValue");
      } else {
        ctlPointRealValue = doValue;
        ctlPointValue = doValue === "0" ? "OFF" : "ON";
      }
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

  // ---- Build aoEnum options ----
  const aoEnumOptions = aoEnumList.map((item) => ({
    label: item.enumString,
    value: item.enumComparisonValue,
  }));

  return (
    <div className="flex flex-col gap-3">
      {/* ---- 制御内容 ---- */}
      <div>
        <p className="text-xs font-semibold text-gray-600 mb-1">
          {t("modal.selectionControlTitle")}
        </p>

        {/* AO_ENUM */}
        {selectedSearchPoint?.pointTypeNum === POINT_TYPE.AO_ENUM && (
          <div>
            <ASelect
              id="aoEnumList"
              placeholder=""
              value={aoEnumValue}
              onChange={handleAoEnumChange}
              options={aoEnumOptions}
              size="lg"
              clearable
              disabled={!selectedSearchPoint}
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
                size="lg"
                clearable
                disabled={!selectedSearchPoint}
              />
              <AFieldError>{errors.doValue}</AFieldError>
            </div>
          )}
        {/* AO */}
        {selectedSearchPoint?.pointTypeNum === POINT_TYPE.AO && (
          <div>
            <div className="flex items-center gap-2">
              <AInput
                maxLength={24}
                className="h-9 text-sm"
                value={aoValue}
                onChange={(e) => handleAoChange(e.target.value)}
                disabled={!selectedSearchPoint}
              />
              <span className="text-sm text-gray-600 shrink-0">
                {selectedSearchPoint?.unitName}
              </span>
            </div>
            <AFieldError>{errors.aoValue}</AFieldError>
          </div>
        )}
      </div>

      {/* ---- keepTime + limitTime ---- */}
      {!isRestoreFlg && (
        <>
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">{t("modal.keepTimeLabel")}</p>
            <ASelect
              id="keepTimeList"
              placeholder=""
              value={selectedKeepTime}
              onChange={onKeepTimeChange}
              options={KEEP_LIMIT_OPTIONS}
              size="lg"
              clearable
              disabled={!selectedSearchPoint}
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">{t("modal.limitTimeLabel")}</p>
            <ASelect
              id="limitTimeList"
              placeholder=""
              value={selectedLimitTime}
              onChange={onLimitTimeChange}
              options={KEEP_LIMIT_OPTIONS}
              size="lg"
              clearable
              disabled={!selectedSearchPoint}
            />
          </div>
        </>
      )}

      {/* ---- Lỗi max point ---- */}
      <AFieldError>{errors.selectedSearchPoint || errors.maxPoint}</AFieldError>

      {/* ---- Nút thêm ---- */}
      <AButton className="w-full  mt-1" onClick={handleAdd}>
        {t("actions.addControl")}
      </AButton>
    </div>
  );
};
