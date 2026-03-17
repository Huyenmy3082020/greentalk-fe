import { useQueryStates } from "nuqs";
import React from "react";

import { getSurveillanceTermBasicInfo } from "./o-surveillance-term.helper";

import type { SurveillanceTermBasicFormData } from "./o-surveillance-term-basic-schema";
import type {
  SurveillanceTermDetail,
  SurveillanceTermDetailQueryParams,
  SurveillanceTermTypeType,
} from "@/types";

import { searchParams } from "@/lib/configs";
import { useSurveillanceTermDetail } from "@/services/hooks";

interface SurveillanceTermContextValue {
  // ── Data ──
  termDetail: SurveillanceTermDetail | undefined;
  isDetailLoading: boolean;
  surveillanceType?: SurveillanceTermTypeType;

  // ── Basic popup state ──
  basicInfo: SurveillanceTermBasicFormData | null;
  openBasicPopup: boolean;
  setOpenBasicPopup: (open: boolean) => void;
  onBasicInfoChange: (info: SurveillanceTermBasicFormData) => void;
}

const SurveillanceTermContext = React.createContext<SurveillanceTermContextValue | undefined>(
  undefined,
);

// ========================================================
// Provider
// ========================================================

interface SurveillanceTermProviderProps {
  children: React.ReactNode;
}

export const OSurveillanceTermProvider = ({ children }: SurveillanceTermProviderProps) => {
  const [params] = useQueryStates(searchParams);
  const [openBasicPopup, setOpenBasicPopup] = React.useState(false);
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
      termDetail,
      isDetailLoading,
      basicInfo,
      openBasicPopup,
      surveillanceType,
      setOpenBasicPopup,
      onBasicInfoChange,
    }),
    [termDetail, isDetailLoading, basicInfo, openBasicPopup, surveillanceType, onBasicInfoChange],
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
