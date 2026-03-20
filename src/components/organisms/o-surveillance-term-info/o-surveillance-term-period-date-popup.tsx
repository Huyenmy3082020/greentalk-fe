import React from "react";
import { useTranslation } from "react-i18next";

import { OSurveillanceTermPeriodForm } from "./o-surveillance-term-period-form";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { getUpdateSurveillanceTermPeriodDateRequest } from "./o-surveillance-term.helper";

import { ADialog } from "@/components/atoms/a-dialog";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import { SurveillanceTermPeriod, type PeriodFormValues } from "@/types";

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
    if (selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL) {
      const startMM = Number(periodFormValues.startMM);
      const startDD = Number(periodFormValues.startDD);
      const endMM = Number(periodFormValues.endMM);
      const endDD = Number(periodFormValues.endDD);

      if (startMM > endMM || (startMM === endMM && startDD > endDD)) {
        notification.error(t("message.alertPeriodReversal"));
        return;
      }
    }

    const request = getUpdateSurveillanceTermPeriodDateRequest();
    updatePeriodDate(request, {
      onSuccess: () => {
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
