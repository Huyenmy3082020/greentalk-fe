import React from "react";
import { useTranslation } from "react-i18next";

import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { MCardFilter } from "@/components/molecules/m-card-filter";

interface DeviceFilterProps {
  /** filter state */
  open: boolean;

  /** maker filter */
  makerOptions: { label: string; value: string }[];
  makerValue: string[];
  onMakerChange: (value: string[]) => void;

  /** product filter */
  productOptions: { label: string; value: string }[];
  productValue: string[];
  onProductChange: (value: string[]) => void;

  /** handlers */
  onOpenChange: (open: boolean) => void;
  onReset: () => void;
  onApply: () => void;
}

export const DeviceFilter: React.FC<DeviceFilterProps> = ({
  open,
  onOpenChange,
  makerOptions,
  makerValue,
  onMakerChange,
  productOptions,
  productValue,
  onProductChange,
  onReset,
  onApply,
}) => {
  const { t } = useTranslation("device");

  return (
    <MCardFilter
      open={open}
      onOpenChange={onOpenChange}
      onReset={onReset}
      onApply={onApply}
      classNames={{
        content: "grid-cols-2",
      }}
    >
      <AMultiSelect
        id="makerName"
        label={t("makerName")}
        options={makerOptions}
        selected={makerValue}
        onChange={onMakerChange}
        className="col-span-2 w-full"
      />

      <AMultiSelect
        id="deviceProductName"
        label={t("deviceProductName")}
        options={productOptions}
        selected={productValue}
        onChange={onProductChange}
        className="col-span-2 w-full"
      />
    </MCardFilter>
  );
};
