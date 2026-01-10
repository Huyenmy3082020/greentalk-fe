import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { AMultiSelect } from "@/components/atoms/a-multi-select";

/**
 * Option item for point type filter.
 */
type Option = {
  label: string;
  value: string;
};

/**
 * Props for PointTypeMultiSelect component.
 */
interface PointTypeFilterProps {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  onReset: () => void;
  onSearch: () => void;
  placeholder?: string;
}

/**
 * Multi-select filter component for point type.
 */
export const PointTypeMultiSelect: React.FC<PointTypeFilterProps> = ({
  options,
  value,
  onChange,
  onReset,
  onSearch,
}) => {
  const { t } = useTranslation("control-list");

  return (
    <div className="rounded-lg bg-white p-4 space-y-3">
      {/* Point type multi-select */}
      <AMultiSelect
        id="pointType"
        label={t("pointType")}
        options={options}
        selected={value}
        onChange={onChange}
        maxDisplayed={100}
        className="w-full"
      />

      {/* Action buttons */}
      <div className="flex justify-end gap-3">
        <AButton variant="ghost" onClick={onReset}>
          {t("reset")}
        </AButton>

        <AButton onClick={onSearch}>{t("search")}</AButton>
      </div>
    </div>
  );
};
