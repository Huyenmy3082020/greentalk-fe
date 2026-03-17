"use client";

import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { COLOR_OPTIONS } from "../o-graphic-screen-popup-color";
import { AExpandableSetting } from "../o-graphic-screen-popup-expandable";

import { ASelect } from "@/components/atoms/a-select";

const SELECT_CLASS_NAMES = {
  label: "bg-slate-50",
} as const;

interface BorderSettingSectionProps {
  border: boolean;
  setBorder: (value: boolean) => void;
  borderColor: string;
  setBorderColor: (value: string) => void;
  borderType: string;
  setBorderType: (value: string) => void;
  colorLabel: string;
  typeLabel: string;
}

export function BorderSettingSection({
  border,
  setBorder,
  borderColor,
  setBorderColor,
  borderType,
  setBorderType,
  colorLabel,
  typeLabel,
}: BorderSettingSectionProps) {
  const { t } = useTranslation("graphic");

  const borderTypeOptions = useMemo(
    () => [
      { label: t("text.label.borderTypes.solid"), value: "1" },
      { label: t("text.label.borderTypes.dashed"), value: "2" },
    ],
    [t],
  );

  return (
    <AExpandableSetting title={t("text.label.border")} checked={border} onCheckedChange={setBorder}>
      <div className="flex items-end gap-8">
        <div className="flex flex-col w-full">
          <ASelect
            label={colorLabel}
            placeholder={t("text.label.borderColor")}
            value={borderColor}
            onChange={setBorderColor}
            options={COLOR_OPTIONS}
            classNames={SELECT_CLASS_NAMES}
          />
        </div>

        <div className="w-px bg-gray-300 self-stretch" />

        <div className="flex flex-col w-full">
          <ASelect
            label={typeLabel}
            value={borderType}
            onChange={setBorderType}
            options={borderTypeOptions}
            classNames={SELECT_CLASS_NAMES}
          />
        </div>
      </div>
    </AExpandableSetting>
  );
}
