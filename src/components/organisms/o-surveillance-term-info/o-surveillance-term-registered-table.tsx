import React from "react";
import { useTranslation } from "react-i18next";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { getOSurveillanceTermRegisteredColumns } from "./o-surveillance-term-registered-columns";

import type { SurveillanceTerm } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

export const OSurveillanceTermRegisteredTable = () => {
  const { t } = useTranslation("surveillance-term");
  const { termDetail } = useSurveillanceTermContext();
  const columns = React.useMemo<ColumnDef<SurveillanceTerm>[]>(
    () => getOSurveillanceTermRegisteredColumns(t),
    [t],
  );

  const { table } = useTable<SurveillanceTerm>({
    data: termDetail?.surveillanceList ?? [],
    columns,
    pageCount: 1,
    getRowId: (_, index) => `alert-${index}`,
    shallow: false,
    clearOnDefault: true,
  });
  return (
    <div className="space-y-2">
      <H6>{t("surveillancePeriodTitle")}</H6>
      <ATable table={table} />
      <div className="flex gap-2 items-center">
        <AButton>{t("button.controlSetting")}</AButton>
        <AButton>{t("button.periodChange")}</AButton>
        <AButton>{t("button.edit", { ns: "common" })}</AButton>
        <AButton variant="destructive">{t("button.back", { ns: "common" })}</AButton>
      </div>
    </div>
  );
};
