import { useQueryStates } from "nuqs";
import React from "react";
import { useNavigate } from "react-router";

import { getSurveillanceTermBasicInfo } from "./o-surveillance-term.helper";

import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type { DateRange } from "react-day-picker";

import { ROUTES, searchParams, serializeUrl } from "@/lib/configs";
import { useSurveillanceTermDetailQuery } from "@/services/hooks";
import {
  SurveillanceTermPeriod,
  type MonitoringPeriod,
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

  // Period
  period: SurveillanceTermPeriodType;
  setPeriod: React.Dispatch<React.SetStateAction<SurveillanceTermPeriodType>>;
  periodYear: number;
  setPeriodYear: React.Dispatch<React.SetStateAction<number>>;
  periodRangeDate: DateRange | undefined;
  setPeriodRangeDate: React.Dispatch<React.SetStateAction<DateRange | undefined>>;
  selectedMonitoring: MonitoringPeriod | null;
  setSelectedMonitoring: React.Dispatch<React.SetStateAction<MonitoringPeriod | null>>;
  // ── Popup state ──
  basicInfo: SurveillanceTermBasicFormData | null;
  openBasicPopup: boolean;
  setOpenBasicPopup: (open: boolean) => void;
  backConfirm: boolean;
  setBackConfirm: React.Dispatch<React.SetStateAction<boolean>>;
  onBasicInfoChange: (info: SurveillanceTermBasicFormData) => void;
  openPeriodDatePopup: boolean;
  setOpenPeriodDatePopup: React.Dispatch<React.SetStateAction<boolean>>;

  onBack: (check: boolean) => void;
}

const SurveillanceTermContext = React.createContext<SurveillanceTermContextValue | undefined>(
  undefined,
);

interface SurveillanceTermProviderProps {
  children: React.ReactNode;
}

export const OSurveillanceTermProvider = ({ children }: SurveillanceTermProviderProps) => {
  const navigate = useNavigate();
  const [params] = useQueryStates(searchParams);
  // Popup State
  const [openBasicPopup, setOpenBasicPopup] = React.useState<boolean>(false);
  const [openPeriodDatePopup, setOpenPeriodDatePopup] = React.useState<boolean>(false);
  const [backConfirm, setBackConfirm] = React.useState<boolean>(false);
  //  Period State
  const [period, setPeriod] = React.useState<SurveillanceTermPeriodType>(
    SurveillanceTermPeriod.NORMAL,
  );
  const [periodYear, setPeriodYear] = React.useState<number>(new Date().getFullYear());
  const [periodRangeDate, setPeriodRangeDate] = React.useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });

  const [basicInfo, setBasicInfo] = React.useState<SurveillanceTermBasicFormData | null>(null);
  const [selectedMonitoring, setSelectedMonitoring] = React.useState<MonitoringPeriod | null>(null);

  const detailParams: SurveillanceTermDetailQueryParams = React.useMemo(
    () => ({ pointId: params.pid, periodGroupId: params.pgid }),
    [params],
  );

  const { data: termDetail, isLoading: isDetailLoading } = useSurveillanceTermDetailQuery(
    detailParams,
    {
      enabled: !!params.pid,
    },
  );

  const surveillanceType = React.useMemo(
    () => termDetail?.surveillanceType,
    [termDetail?.surveillanceType],
  );

  const onBasicInfoChange = React.useCallback((info: SurveillanceTermBasicFormData) => {
    setBasicInfo(info);
  }, []);

  const onBack = React.useCallback(
    (check: boolean) => {
      if (check && !termDetail?.periodGroupId) {
        setBackConfirm(true);
        return;
      }
      navigate(
        serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL, {
          pid: params?.pid,
        }),
        {
          replace: true,
        },
      );
    },
    [termDetail?.periodGroupId, params, navigate],
  );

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
      onBack,
      backConfirm,
      setBackConfirm,
      selectedMonitoring,
      setSelectedMonitoring,
      openPeriodDatePopup,
      setOpenPeriodDatePopup,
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
      onBack,
      backConfirm,
      setBackConfirm,
      selectedMonitoring,
      setSelectedMonitoring,
      openPeriodDatePopup,
      setOpenPeriodDatePopup,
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
