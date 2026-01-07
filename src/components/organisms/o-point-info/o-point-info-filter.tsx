import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { AMultiSelect } from "@/components/atoms/a-multi-select";
import { ASelect } from "@/components/atoms/a-select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const POINT_TYPES = [
  { value: "Pi", label: "Pi" },
  { value: "Ai", label: "Ai" },
  { value: "Ai_Enum", label: "Ai Enum" },
  { value: "Do", label: "Do" },
  { value: "Ao", label: "Ao" },
];

const UNITS = [
  { value: "kWh", label: "kWh" },
  { value: "kW", label: "kW" },
  { value: "%", label: "%" },
];

const GROUPS = [
  { value: "group1", label: "グループ1" },
  { value: "group2", label: "グループ2" },
];

export const OPointInfoFilter = () => {
  const { t } = useTranslation("point-info");

  const [poinsType, setPointsType] = React.useState<string[]>([]);

  return (
    <Card className="rounded-2xl py-4 border-none">
      <CardContent className="px-4 grid grid-cols-3 gap-6">
        <ASelect
          id="group"
          label={t("group")}
          placeholder={t("group")}
          options={GROUPS}
          classNames={{
            label: "bg-card",
          }}
        />
        <AMultiSelect
          id="pointType"
          label={t("pointType")}
          placeholder={t("pointType")}
          onChange={(selected: string[]) => setPointsType(selected)}
          selected={poinsType}
          options={POINT_TYPES}
          showSearch={false}
          classNames={{
            label: "bg-card",
          }}
        />
        <AMultiSelect
          id="unit"
          label={t("unit")}
          placeholder={t("unit")}
          onChange={() => []}
          selected={[]}
          options={UNITS}
          showSearch={false}
          classNames={{
            label: "bg-card",
          }}
        />
      </CardContent>
      <CardFooter className="px-4 gap-4 justify-end">
        <AButton variant="ghost" className="">
          {t("filterSection.reset")}
        </AButton>
        <AButton className="">{t("filterSection.apply")}</AButton>
      </CardFooter>
    </Card>
  );
};
