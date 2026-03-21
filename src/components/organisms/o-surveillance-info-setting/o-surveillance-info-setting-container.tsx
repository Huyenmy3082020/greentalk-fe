import { useEffect } from "react";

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
import { useSurveillanceInfoSettingQuery } from "@/services/hooks/use-surveillance-info-setting";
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
        return <OCycleSettingTable />;
      default:
        return null;
    }
  };

  const renderPanelByType = () => {
    switch (surveillancePointType) {
      case SurveillancePointType.DEMAND:
        return <ODemandSettingPanel />;
      case SurveillancePointType.ANALOG:
        return <OAnalogSettingPanel />;
      case SurveillancePointType.SCHEDULE:
        return <OScheduleSettingPanel />;
      case SurveillancePointType.CYCLE:
        return <OCycleSettingPanel />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col h-full overflow-hidden bg-white p-6 gap-y-6 rounded-lg">
      <div className="w-full flex-1 flex min-h-0 overflow-y-auto">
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
            <OSurveillanceInfoSettingActions />
          </div>
        </>
      </div>
    </div>
  );
};
