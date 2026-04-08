import React from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  formatSurveillanceTermMonitoringPeriod,
  getSurveillanceTermSchedulePeriod,
} from "./o-surveillance-term.helper";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog/m-confirm-delete-dialog";
import { ROUTES } from "@/lib/configs";
import {
  invalidateSurveillanceMonitoringSpecial,
  invalidateSurveillanceTermDetail,
  useSurveillanceTermDetailMutations,
} from "@/services/hooks";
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
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");
  const { params, termDetail, periodYear } = useSurveillanceTermContext();
  const { deleteMonitoring, isDeletingMonitoring } = useSurveillanceTermDetailMutations();

  const title = React.useMemo(() => {
    const type =
      monitoringPeriod?.type === SurveillanceTermPeriod.NORMAL
        ? t("table.normal")
        : t("table.special");
    const period = formatSurveillanceTermMonitoringPeriod(
      monitoringPeriod?.startDate,
      monitoringPeriod?.endDate,
      monitoringPeriod?.type,
      periodYear,
    );
    return t("message.alertCheckDelete", { value: `${type}:${period}` });
  }, [t, periodYear, monitoringPeriod]);

  const handleDelete = async () => {
    if (!monitoringPeriod) return;
    const deleteParams: DeleteSurveillanceTermMonitoringParams = {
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
    await deleteMonitoring(deleteParams, {
      onSuccess: ({ data }) => {
        onSuccess?.();
        if (!data.periodGroupId) {
          navigate(
            {
              pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO,
              search: createSearchParams({
                pid: String(termDetail?.pointId),
                suType: params?.suType,
                seCeType: params?.scheduleCycleType,
              }).toString(),
            },
            { replace: true },
          );
          invalidateSurveillanceTermDetail({
            pointId: params.pid,
          });
          invalidateSurveillanceMonitoringSpecial({
            pointId: params.pid,
            year: periodYear,
          });
          return;
        }
        invalidateSurveillanceTermDetail();
        invalidateSurveillanceMonitoringSpecial();
      },
      onSettled: () => {
        onOpenChange?.(false);
      },
    });
  };

  return (
    <MConfirmDeleteDialog
      title={title}
      open={open}
      isLoading={isDeletingMonitoring}
      onOpenChange={onOpenChange}
      onDelete={handleDelete}
    />
  );
};
