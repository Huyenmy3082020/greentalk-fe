import React from "react";
import { useTranslation } from "react-i18next";

import { formatSurveillanceTermMonitoringPeriod } from "./o-surveillance-term.helper";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import {
  SurveillanceTermPeriod,
  type MonitoringPeriod,
  type SurveillanceDetailSettings,
} from "@/types";

interface Props {
  open?: boolean;
  monitoringPeriod: MonitoringPeriod;
  onOpenChange?: (open: boolean) => void;
  detailSettings?: SurveillanceDetailSettings;
  onSuccess?: () => void;
}

export const OSurveillanceTermMonitoringDelete = ({
  open,
  monitoringPeriod,
  onOpenChange,
  onSuccess,
}: Props) => {
  const { t } = useTranslation("surveillance-term");

  const title = React.useMemo(() => {
    const type =
      monitoringPeriod?.type === SurveillanceTermPeriod.NORMAL
        ? t("table.normal")
        : t("table.special");
    const period = formatSurveillanceTermMonitoringPeriod(
      monitoringPeriod?.startDate,
      monitoringPeriod?.endDate,
      t,
    );
    return t("message.alertCheckDelete", { value: `${type}:${period}` });
  }, [t, monitoringPeriod]);

  const handleDelete = async () => {
    if (!monitoringPeriod) return;

    onOpenChange?.(false);
    onSuccess?.();
  };

  return (
    <MConfirmDeleteDialog
      title={title}
      open={open}
      isLoading={false}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
