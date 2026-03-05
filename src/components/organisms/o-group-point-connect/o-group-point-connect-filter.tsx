import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";

const UNIT_OPTIONS = [
  { label: "℃", value: "celsius" },
  { label: "%", value: "percent" },
];

export const OGroupPointConnectFilter: React.FC = () => {
  const { t } = useTranslation("point-info");

  return (
    <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-4">
      {/* Point type */}
      <AInput
        id="type"
        label={t("pointType")}
        value=""
        onChange={() => {}}
        placeholder={t("pointType")}
      />

      {/* Unit */}
      <ASelect
        id="unit"
        label={t("unit")}
        options={UNIT_OPTIONS}
        value=""
        onChange={() => {}}
        placeholder={t("unit")}
      />

      {/* Search button */}
      <AButton className="h-10 px-6">{t("search")}</AButton>
    </div>
  );
};
