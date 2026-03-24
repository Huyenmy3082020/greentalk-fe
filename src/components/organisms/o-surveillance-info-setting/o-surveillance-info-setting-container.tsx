import { useEffect } from "react";
import { useNavigate } from "react-router";

import { getMockRowsByType } from "./o-surveillance-info-setting-mock";

import {
  OAnalogSettingPanel,
  OAnalogSettingTable,
  OCycleSettingPanel,
  OCycleSettingTable,
  ODemandSettingPanel,
  ODemandSettingTable,
  OScheduleSettingPanel,
  OScheduleSettingTable,
  OSurveillanceInfoSettingActions,
  OSurveillanceInfoSettingClock,
  OSurveillanceInfoSettingDaySelector,
} from ".";

import { ALoading } from "@/components/atoms/a-loading";
import { ROUTES } from "@/lib/configs";
import {
  // useSaveInfoSettingMutation,
  useSurveillanceInfoSettingQuery,
} from "@/services/hooks/use-surveillance-info-setting";
import { useSurveillanceInfoSettingStore } from "@/stores/surveillance-info-setting.store";
import { SurveillancePointType } from "@/types";

type Props = {
  pointId: string;
  periodGroupId?: string;
};

export const OSurveillanceInfoSettingContainer = ({ pointId, periodGroupId }: Props) => {
  const { data, isLoading } = useSurveillanceInfoSettingQuery({
    pointId,
    periodGroupId,
  });
  const setRows = useSurveillanceInfoSettingStore((s) => s.setRows);
  const resetStore = useSurveillanceInfoSettingStore((s) => s.resetStore);

  const navigate = useNavigate();
  /** Load mock data when surveillance type changes */
  useEffect(() => {
    if (data?.surveillancePointType !== undefined) {
      const mockRows = getMockRowsByType(data.surveillancePointType);
      setRows(mockRows);
    }
    return () => {
      resetStore();
    };
  }, [data?.surveillancePointType, setRows, resetStore]);

  if (isLoading) {
    return <ALoading />;
  }

  if (!data) {
    return null;
  }

  const handleSave = () => {
    // useSaveInfoSettingMutation({})
    console.log("handleSave");
  };

  const handleCancel = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_DETAIL);
  };

  const { surveillancePointType, pointType } = data;

  const renderTableByType = () => {
    switch (surveillancePointType) {
      case SurveillancePointType.DEMAND:
        return <ODemandSettingTable />;
      case SurveillancePointType.ANALOG:
        return <OAnalogSettingTable />;
      case SurveillancePointType.SCHEDULE:
        return <OScheduleSettingTable />;
      case SurveillancePointType.CYCLE:
        return <OCycleSettingTable cyclePatternList={data.wordingSelectCyclePatternList ?? []} />;
      default:
        return null;
    }
  };

  const renderPanelByType = () => {
    switch (surveillancePointType) {
      case SurveillancePointType.DEMAND:
        return <ODemandSettingPanel valueUnit={data.wordingValueUnit} />;
      case SurveillancePointType.ANALOG:
        return <OAnalogSettingPanel />;
      case SurveillancePointType.SCHEDULE:
        return <OScheduleSettingPanel pointType={pointType} valueUnit={data.wordingValueUnit} />;
      case SurveillancePointType.CYCLE:
        return (
          <OCycleSettingPanel
            pointType={pointType}
            valueUnit={data.wordingValueUnit}
            cyclePatternList={data.wordingSelectCyclePatternList ?? []}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col h-full bg-white p-6 gap-y-6 rounded-lg">
      <div className="w-full flex-1 flex min-h-0">
        <>
          <div className="flex-1 min-w-0 pr-4 border-r border-slate-200 gap-y-4 flex flex-col">
            <OSurveillanceInfoSettingDaySelector />
            <OSurveillanceInfoSettingClock
              surveillancePointType={surveillancePointType}
              pointType={pointType}
            />
            {renderTableByType()}
          </div>
          <div className="w-[400px] shrink-0 pl-4 flex flex-col justify-between">
            {renderPanelByType()}
            <OSurveillanceInfoSettingActions handleSave={handleSave} handleCancel={handleCancel} />
          </div>
        </>
      </div>
    </div>
  );
};
