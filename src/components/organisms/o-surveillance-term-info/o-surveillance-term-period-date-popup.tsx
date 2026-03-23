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
    openPeriodDatePopup,
    setOpenPeriodDatePopup,
  } = useSurveillanceTermContext();

  const { updatePeriodDate, isUpdatingPeriodDate } = useSurveillanceTermDetailMutations();

  const [periodFormValues, setPeriodFormValues] = React.useState<PeriodFormValues>({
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
    const startMM = periodFormValues.startMM;
    const startDD = periodFormValues.startDD;
    const endMM = periodFormValues.endMM;
    const endDD = periodFormValues.endDD;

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
      onSettled: () => {
        setOpenPeriodDatePopup(false);
      },
    });
  };

  const handleCancel = () => {
    setOpenPeriodDatePopup(false);
  };

  React.useEffect(() => {
    if (!selectedMonitoring) return;
    setPeriodFormValues({
      startMM: String(Number(selectedMonitoring.startDate.substring(0, 2))),
      startDD: String(Number(selectedMonitoring.startDate.substring(2, 4))),
      endMM: String(Number(selectedMonitoring.endDate.substring(0, 2))),
      endDD: String(Number(selectedMonitoring.endDate.substring(2, 4))),
    });
    setUpdateYear(periodYear);
  }, [selectedMonitoring, periodYear]);

  return (
    <ADialog
      title="期間変更"
      open={openPeriodDatePopup}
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
          value={periodFormValues}
          onChange={setPeriodFormValues}
          isSelectYear={selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL}
          yearOptions={yearOptions}
        />
      </div>
    </ADialog>
  );
};
