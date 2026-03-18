import { useQueryStates } from "nuqs";
import React from "react";

import { getSurveillanceTermBasicInfo } from "./o-surveillance-term.helper";

import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type { DateRange } from "react-day-picker";

import { searchParams } from "@/lib/configs";
import { useSurveillanceTermDetail } from "@/services/hooks";
import {
  SurveillanceTermPeriod,
  type SurveillanceTermDetail,
  type SurveillanceTermDetailQueryParams,
  type SurveillanceTermPeriodType,
  type SurveillanceTermTypeType,
} from "@/types";

interface SurveillanceTermContextValue {
  // ── Data ──
  termDetail: SurveillanceTermDetail | undefined;
  isDetailLoading: boolean;
  surveillanceType?: SurveillanceTermTypeType;

  // Period Date
  period: SurveillanceTermPeriodType;
  setPeriod: React.Dispatch<React.SetStateAction<SurveillanceTermPeriodType>>;
  periodYear: number;
  setPeriodYear: React.Dispatch<React.SetStateAction<number>>;
  periodRangeDate: DateRange | undefined;
  setPeriodRangeDate: React.Dispatch<React.SetStateAction<DateRange | undefined>>;

  // ── Basic popup state ──
  basicInfo: SurveillanceTermBasicFormData | null;
  openBasicPopup: boolean;
  setOpenBasicPopup: (open: boolean) => void;
  onBasicInfoChange: (info: SurveillanceTermBasicFormData) => void;
}

const SurveillanceTermContext = React.createContext<SurveillanceTermContextValue | undefined>(
  undefined,
);

interface SurveillanceTermProviderProps {
  children: React.ReactNode;
}

export const OSurveillanceTermProvider = ({ children }: SurveillanceTermProviderProps) => {
  const [params] = useQueryStates(searchParams);
  const [openBasicPopup, setOpenBasicPopup] = React.useState(false);
  const [period, setPeriod] = React.useState<SurveillanceTermPeriodType>(
    SurveillanceTermPeriod.NORMAL,
  );

  const [periodYear, setPeriodYear] = React.useState<number>(new Date().getFullYear());
  const [periodRangeDate, setPeriodRangeDate] = React.useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });

  const [basicInfo, setBasicInfo] = React.useState<SurveillanceTermBasicFormData | null>(null);

  const detailParams: SurveillanceTermDetailQueryParams = React.useMemo(
    () => ({ pointId: params.pid, periodGroupId: params.pgid }),
    [params],
  );

  const { data: termDetail, isLoading: isDetailLoading } = useSurveillanceTermDetail(detailParams, {
    enabled: !!params.pid,
  });

  const surveillanceType = React.useMemo(
    () => termDetail?.surveillanceType,
    [termDetail?.surveillanceType],
  );

  const onBasicInfoChange = React.useCallback((info: SurveillanceTermBasicFormData) => {
    setBasicInfo(info);
  }, []);

  React.useEffect(() => {
    if (termDetail?.periodGroupId || isDetailLoading) return;
    setOpenBasicPopup(true);
  }, [termDetail, isDetailLoading]);

  React.useEffect(() => {
    setBasicInfo(getSurveillanceTermBasicInfo(termDetail));
  }, [termDetail]);

  const value = React.useMemo<SurveillanceTermContextValue>(
    () => ({
      period,
      setPeriod,
      periodYear,
      setPeriodYear,
      periodRangeDate,
      setPeriodRangeDate,
      termDetail,
      isDetailLoading,
      basicInfo,
      openBasicPopup,
      surveillanceType,
      setOpenBasicPopup,
      onBasicInfoChange,
    }),
    [
      period,
      setPeriod,
      periodYear,
      setPeriodYear,
      periodRangeDate,
      setPeriodRangeDate,
      termDetail,
      isDetailLoading,
      basicInfo,
      openBasicPopup,
      surveillanceType,
      onBasicInfoChange,
    ],
  );

  return (
    <SurveillanceTermContext.Provider value={value}>{children}</SurveillanceTermContext.Provider>
  );
};

export const useSurveillanceTermContext = (): SurveillanceTermContextValue => {
  const context = React.useContext(SurveillanceTermContext);
  if (!context) {
    throw new Error("useSurveillanceTermProvider must be used within SurveillanceTermProvider");
  }
  return context;
};
