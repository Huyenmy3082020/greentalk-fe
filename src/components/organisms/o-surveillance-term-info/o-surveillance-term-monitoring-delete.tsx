import React from "react";
import { useTranslation } from "react-i18next";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  formatSurveillanceTermMonitoringPeriod,
  getSurveillanceTermSchedulePeriod,
} from "./o-surveillance-term.helper";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import {
  SurveillanceTermPeriod,
  type DeleteSurveillanceTermMonitoringParams,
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
  const { termDetail, periodYear } = useSurveillanceTermContext();
  const { deleteMonitoring, isDeletingMonitoring } = useSurveillanceTermDetailMutations();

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
    const params: DeleteSurveillanceTermMonitoringParams = {
      pointId: termDetail?.pointId,
      year: periodYear,
      periodGroupId: termDetail?.periodGroupId,
      periodId: termDetail?.periodId,
      schedulePeriod: getSurveillanceTermSchedulePeriod(
        monitoringPeriod?.startDate,
        monitoringPeriod.endDate,
        monitoringPeriod?.type,
      ),
    };
    await deleteMonitoring(params, {
      onSuccess: () => {
        onOpenChange?.(false);
        onSuccess?.();
      },
    });
  };

  return (
    <MConfirmDeleteDialog
      title={title}
      open={open}
      isLoading={false}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
      cancelButtonProps={{
        disabled: isDeletingMonitoring,
      }}
      confirmButtonProps={{
        loading: isDeletingMonitoring,
        disabled: isDeletingMonitoring,
      }}
    />
  );
};
