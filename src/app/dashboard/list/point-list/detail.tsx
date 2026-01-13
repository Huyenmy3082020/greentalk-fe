"use client";

import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import {
  OPointDetailAlarmSettings,
  OPointDetailBasicInfo,
  OPointDetailChart,
  OPointDetailMeasurement,
  OPointDetailStatus,
} from "@/components/organisms/o-point-detail";
import { ROUTES } from "@/lib/configs";

export default function PointDetailPage() {
  const { t } = useTranslation("list");

  // Mock data - replace with actual data from API
  const mockData = {
    basicInfo: {
      id: 1,
      name: "テスト用3",
      device: "(920MHz)電力計ノード (SW-4260-1100)",
      measurementType: "Ai (P1-P2間電圧:V)",
      group: undefined,
    },
    statusInfo: {
      operationLock: undefined,
      departure: undefined,
    },
    alarmSettings: {
      monitoringName: "上下限監視_電流1",
      alarm: undefined,
      upperLimitSettings: {
        upperOccurrenceValue: undefined,
        upperRecoveryValue: undefined,
        lowerOccurrenceValue: undefined,
        lowerRecoveryValue: undefined,
      },
      demandAlarmSettings: {
        alarmLevel1: undefined,
        alarmLevel2: undefined,
        alarmLevel3: undefined,
        alarmLevel4: undefined,
      },
    },
    measurementInfo: {
      operationStatus: {
        di1: undefined,
        di2: undefined,
        iDi1: undefined,
        iDi2: undefined,
        iDi3: undefined,
        do: undefined,
      },
      measurementValue: {
        totalIntegratedValue: undefined,
        hourlyDifferenceValue: undefined,
        dailyDifferenceValue: undefined,
      },
      measuredOrSetValue: undefined,
    },
  };

  return (
    <div className="flex w-full flex-col">
      <div className="flex w-full flex-col gap-8">
        {/* Basic Info and Chart Row */}
        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-[minmax(400px,444px)_1fr]">
          <OPointDetailBasicInfo {...mockData.basicInfo} />
          <OPointDetailChart />
        </div>

        {/* Status, Alarm Settings and Measurement Row */}
        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-[minmax(400px,444px)_1fr]">
          {/* Left Column: Status and Alarm Settings */}
          <div className="flex flex-col gap-6">
            <OPointDetailStatus {...mockData.statusInfo} />
            <OPointDetailAlarmSettings {...mockData.alarmSettings} />
          </div>

          {/* Right Column: Measurement Info */}
          <OPointDetailMeasurement {...mockData.measurementInfo} />
        </div>

        {/* Back Button */}
        <div className="flex gap-4">
          <AButton
            variant="outline"
            className="ml-auto h-10 w-fit min-w-[154px] border-gray-600 bg-slate-50 px-[52px] py-2.5 text-sm font-medium leading-5 tracking-[1.25px] text-gray-600 hover:bg-slate-100"
          >
            <Link to={ROUTES.DASHBOARD.LIST.POINT_LIST}>{t("detail.backToList")}</Link>
          </AButton>
        </div>
      </div>
    </div>
  );
}
