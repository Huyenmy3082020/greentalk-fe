import React from "react";
import { useTranslation } from "react-i18next";

import { OSurveillanceTermPeriodForm } from "./o-surveillance-term-period-form";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { getSurveillanceTermSchedulePeriod } from "./o-surveillance-term.helper";

import { ADialog } from "@/components/atoms/a-dialog";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import {
  SurveillanceTermPeriod,
  type PeriodFormValues,
  type UpdateSurveillanceTermPeriodDateRequest,
} from "@/types";

export const OSurveillanceTermPeriodDatePopup = () => {
  const { t } = useTranslation("surveillance-term");
  const {
    termDetail,
    selectedMonitoring,
    periodYear,
    setSelectedMonitoring,
    setOpenPeriodDatePopup,
    setPeriodFormValues,
  } = useSurveillanceTermContext();

  const { updatePeriodDate, isUpdatingPeriodDate } = useSurveillanceTermDetailMutations();

  const [rangeDate, setRangeDate] = React.useState<PeriodFormValues>({
    startMM: "",
    startDD: "",
    endMM: "",
    endDD: "",
  });
  const [updateYear, setUpdateYear] = React.useState<number>(periodYear);

  const yearOptions = React.useMemo(() => {
    const min = Number(termDetail?.minYear ?? new Date().getFullYear());
    const max = Number(termDetail?.maxYear ?? new Date().getFullYear());
    return Array.from({ length: max - min + 1 }, (_, i) => ({
      value: String(min + i),
      label: String(min + i),
    }));
  }, [termDetail?.minYear, termDetail?.maxYear]);

  const handleConfirm = () => {
    if (!selectedMonitoring) return;
    const startMM = rangeDate.startMM;
    const startDD = rangeDate.startDD;
    const endMM = rangeDate.endMM;
    const endDD = rangeDate.endDD;

    if (selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL) {
      if (
        Number(startMM) > Number(endMM) ||
        (Number(startMM) === Number(endMM) && Number(startDD) > Number(endDD))
      ) {
        notification.error(t("message.alertPeriodReversal"));
        return;
      }
    }

    const request: UpdateSurveillanceTermPeriodDateRequest = {
      year: periodYear,
      pointId: termDetail?.pointId,
      periodGroupId: termDetail?.periodGroupId,
      periodId: selectedMonitoring?.periodId,
      periodSurveillanceType: selectedMonitoring?.type,
      startMM: startMM.padStart(2, "0"),
      startDD: startDD.padStart(2, "0"),
      endMM: endMM.padStart(2, "0"),
      endDD: endDD.padStart(2, "0"),
      surveillanceType: termDetail?.surveillanceType,
      schedulePeriod: getSurveillanceTermSchedulePeriod(
        selectedMonitoring?.startDate,
        selectedMonitoring.endDate,
        selectedMonitoring?.type,
      ),
    };

    if (selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL) {
      request.updateYear = updateYear;
    }
    updatePeriodDate(request, {
      onSuccess: () => {
        setSelectedMonitoring(null);
      },
      onSettled: () => {
        setPeriodFormValues(rangeDate);
        setOpenPeriodDatePopup(false);
      },
    });
  };

  const handleCancel = () => {
    setOpenPeriodDatePopup(false);
  };

  React.useEffect(() => {
    if (!selectedMonitoring) return;
    setRangeDate({
      startMM: String(Number(selectedMonitoring.startDate.substring(0, 2))),
      startDD: String(Number(selectedMonitoring.startDate.substring(2, 4))),
      endMM: String(Number(selectedMonitoring.endDate.substring(0, 2))),
      endDD: String(Number(selectedMonitoring.endDate.substring(2, 4))),
    });
    setUpdateYear(periodYear);
  }, [selectedMonitoring, periodYear]);

  return (
    <ADialog
      open
      title={t("modal.periodDate.title")}
      onOpenChange={setOpenPeriodDatePopup}
      onCancel={handleCancel}
      className={cn("w-[80vw] sm:max-w-[789px]")}
      onConfirm={handleConfirm}
      confirmButtonProps={{
        loading: isUpdatingPeriodDate,
        disabled: isUpdatingPeriodDate,
      }}
      cancelButtonProps={{
        disabled: isUpdatingPeriodDate,
      }}
      confirmText={t("button.decide", { ns: "common" })}
    >
      <div
        className="space-y-4 bg-slate-50 p-4 rounded-md"
        style={
          {
            "--background": "var(--color-slate-50",
          } as React.CSSProperties
        }
      >
        <OSurveillanceTermPeriodForm
          updateYear={updateYear}
          setUpdateYear={setUpdateYear}
          value={rangeDate}
          onChange={setRangeDate}
          isSelectYear={selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL}
          yearOptions={yearOptions}
        />
      </div>
    </ADialog>
  );
};
