import React from "react";
import { useTranslation } from "react-i18next";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";
interface OPointControlListFilterProps {
  /** filter state */
  open: boolean;
  value: string[];

  /** handlers */
  onOpenChange: (open: boolean) => void;
  onChange: (value: string[]) => void;
  onReset: () => void;
  onApply: () => void;

  /** data */
  options: {
    label: string;
    value: string;
  }[];
}

export const OPointControlListFilter: React.FC<OPointControlListFilterProps> = ({
  open,
  onOpenChange,
  options,
  value,
  onChange,
  onReset,
  onApply,
}) => {
  const { t } = useTranslation("control-list");

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={onReset}
      onApply={onApply}
      classNames={{
        content: "grid-cols-1",
      }}
    >
      <AMultiSelect
        id="pointType"
        label={t("pointType")}
        options={options}
        selected={value}
        onChange={onChange}
        className="col-span-4 w-full"
        maxDisplayed={100}
      />
    </MCardFilter>
  );
};
