"use client";

import { useQueryStates } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ODeleteSurveillancePeriodDialog } from "./o-delete-surveillance-period-dialog";
import { OSurveillanceInfoDetailAlertTable } from "./o-surveillance-info-detail-alert-table";
import { OSurveillanceInfoDetailHeader } from "./o-surveillance-info-detail-header";
import { OSurveillanceInfoDetailSurveillanceTable } from "./o-surveillance-info-detail-surveillance-table";

import { Body1 } from "@/components/atoms/a-typography";
import { ROUTES, searchParams } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useSurveillanceAlertHistoryQuery, useSurveillanceInfoDetailQuery } from "@/services/hooks";

export const OSurveillanceInfoDetail = () => {
  const { t } = useTranslation("surveillance-info");
  const navigate = useNavigate();
  const [params] = useQueryStates(searchParams);

  const pointId = React.useMemo(() => {
    const parsed = Number(params.pid);
    return Number.isFinite(parsed) ? parsed : 0;
  }, [params.pid]);

  const { data: detail, isLoading: isDetailLoading } = useSurveillanceInfoDetailQuery(pointId);

  const [selectedPeriodGroupId, setSelectedPeriodGroupId] = React.useState<number | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [isDeletingPeriodGroup, setIsDeletingPeriodGroup] = React.useState(false);

  React.useEffect(() => {
    if (!detail) {
      setSelectedPeriodGroupId(null);
      return;
    }

    const hasSelectedPeriodGroup =
      detail.selectedPeriodGroupId !== null &&
      detail.rows.some((row) => row.periodGroupId === detail.selectedPeriodGroupId);

    if (hasSelectedPeriodGroup) {
      setSelectedPeriodGroupId(detail.selectedPeriodGroupId);
      return;
    }

    setSelectedPeriodGroupId(detail.rows[0]?.periodGroupId ?? null);
  }, [detail]);

  const selectedRow = React.useMemo(() => {
    if (!detail || selectedPeriodGroupId === null) return null;

    return detail.rows.find((row) => row.periodGroupId === selectedPeriodGroupId) ?? null;
  }, [detail, selectedPeriodGroupId]);

  const selectedSurveillanceId = React.useMemo(() => {
    if (!selectedRow || selectedRow.surveillanceIds.length === 0) return "";
    return selectedRow.surveillanceIds.join("_");
  }, [selectedRow]);

  const { data: alertHistory, isLoading: isAlertLoading } = useSurveillanceAlertHistoryQuery({
    payload: selectedSurveillanceId ? { surveillanceId: selectedSurveillanceId } : undefined,
    enabled: selectedSurveillanceId.length > 0,
  });

  const handleNavigateBack = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_LIST);
  };

  const handleOpenDeleteDialog = () => {
    if (!selectedRow) {
      notification.warning(t("detail.messages.deleteNotSelected"));
      return;
    }

    setOpenDeleteDialog(true);
  };

  if (pointId <= 0) {
    return <Body1 className="text-slate-500">{t("detail.invalidPointId")}</Body1>;
  }

  if (!isDetailLoading && !detail) {
    return <Body1 className="text-slate-500">{t("detail.invalidPointId")}</Body1>;
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 pb-2 md:gap-5 xl:gap-6">
        <OSurveillanceInfoDetailHeader
          detail={detail}
          onBack={handleNavigateBack}
          onDelete={handleOpenDeleteDialog}
          isDeleting={isDeletingPeriodGroup}
          isDeleteDisabled={!selectedRow}
        />

        <OSurveillanceInfoDetailSurveillanceTable
          mode={detail?.mode ?? "schedule_cycle"}
          rows={detail?.rows ?? []}
          selectedPeriodGroupId={selectedPeriodGroupId}
          onSelectRow={setSelectedPeriodGroupId}
          isLoading={isDetailLoading}
        />

        <OSurveillanceInfoDetailAlertTable
          mode={detail?.mode ?? "schedule_cycle"}
          data={alertHistory}
          isLoading={isAlertLoading}
        />
      </div>

      <ODeleteSurveillancePeriodDialog
        open={openDeleteDialog}
        row={selectedRow}
        pointId={pointId}
        onOpenChange={setOpenDeleteDialog}
        onSuccess={() => {
          setOpenDeleteDialog(false);
          setSelectedPeriodGroupId(null);
        }}
        onDeletingChange={setIsDeletingPeriodGroup}
      />
    </>
  );
};
