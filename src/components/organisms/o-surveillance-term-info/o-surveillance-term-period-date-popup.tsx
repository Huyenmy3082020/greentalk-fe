import React from "react";

import { OSurveillanceTermPeriodForm } from "./o-surveillance-term-period-form";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import { getUpdateSurveillanceTermPeriodDateRequest } from "./o-surveillance-term.helper";

import type { DateRange } from "react-day-picker";

import { ADialog } from "@/components/atoms/a-dialog";
import { cn } from "@/lib/utils";
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import { SurveillanceTermPeriod } from "@/types";

export const OSurveillanceTermPeriodDatePopup = () => {
  const {
    termDetail,
    selectedMonitoring,
    periodYear,
    openPeriodDatePopup,
    setOpenPeriodDatePopup,
  } = useSurveillanceTermContext();

  const { updatePeriodDate, isUpdatingPeriodDate } = useSurveillanceTermDetailMutations();

  const [dateRange, setDateRange] = React.useState<DateRange | undefined>();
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
    const startMM = Number(selectedMonitoring.startDate.substring(0, 2));
    const startDD = Number(selectedMonitoring.startDate.substring(2, 4));
    const endMM = Number(selectedMonitoring.endDate.substring(0, 2));
    const endDD = Number(selectedMonitoring.endDate.substring(2, 4));

    const from = new Date(periodYear, startMM - 1, startDD);
    const to = new Date(periodYear, endMM - 1, endDD);
    setDateRange({
      from,
      to,
    });
  }, [periodYear, selectedMonitoring]);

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
          dateRange={dateRange}
          setDateRange={setDateRange}
          isSelectYear={selectedMonitoring?.type === SurveillanceTermPeriod.SPECIAL}
          yearOptions={yearOptions}
        />
      </div>
    </ADialog>
  );
};
