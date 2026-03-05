import { useEffect } from "react";

import type { TFunction } from "i18next";

import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { PointType, type PointAoEnumItem } from "@/types";

type AfterControlFieldProps = {
  pointTypeName?: string;
  settingValue: string;
  setSettingValue: (value: string) => void;
  aoEnumOptions?: PointAoEnumItem[];
  error?: string;
  t: TFunction;
  unit?: string;
};
const DO_ON_OFF_OPTIONS = [
  { value: "ON", label: "ON" },
  { value: "OFF", label: "OFF" },
];

export function AfterControlField({
  pointTypeName,
  setSettingValue,
  aoEnumOptions = [],
  settingValue,
  error,
  t,
  unit,
}: AfterControlFieldProps) {
  const hasError = Boolean(error);

  const aoEnumOptionsSelect = aoEnumOptions?.map((item) => ({
    value: String(item.selectValue),
    label: item.selectName,
  }));

  useEffect(() => {
    if (pointTypeName === PointType.AO_ENUM) {
      if (aoEnumOptions?.length) {
        setSettingValue(String(aoEnumOptions[0].selectValue));
      }
    }

    if (pointTypeName === PointType.DO) {
      setSettingValue("ON");
    }
  }, [pointTypeName, aoEnumOptions]);
  if (pointTypeName === PointType.AO) {
    return (
      <div>
        <AField data-invalid={hasError} className="gap-1">
          <div className="flex items-center gap-2">
            <AInput
              label={t("sections.settingInfo.afterControl")}
              value={settingValue}
              onChange={(e) => setSettingValue(e.target.value)}
              className="flex-1"
              type="number"
              placeholder={t("sections.settingInfo.afterControl")}
              aria-invalid={hasError}
              required
            />

            <span className="text-sm whitespace-nowrap">{unit}</span>
          </div>
          {error && <AFieldError>{error}</AFieldError>}
        </AField>
      </div>
    );
  }

  if (pointTypeName === PointType.AO_ENUM) {
    return (
      <ASelect
        label={t("sections.settingInfo.afterControl")}
        value={settingValue}
        onChange={(value) => setSettingValue(value)}
        options={aoEnumOptionsSelect}
        className="w-full"
        classNames={{ label: "bg-gray-50!" }}
        required
      />
    );
  }

  if (pointTypeName === PointType.DO) {
    return (
      <ASelect
        label={t("sections.settingInfo.afterControl")}
        placeholder={t("sections.settingInfo.afterControl")}
        value={settingValue}
        onChange={(value) => setSettingValue(value)}
        options={DO_ON_OFF_OPTIONS}
        required
        classNames={{ label: "bg-gray-50!" }}
      />
    );
  }

  return null;
}
