"use client";

import { useQueryStates } from "nuqs";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { H6 } from "@/components/atoms/a-typography";
import {
  OPointDetailAlarmSettings,
  OPointDetailBasicInfo,
  OPointDetailMeasurement,
  OPointDetailStatus,
  PointDetailRecentValueChangeRenderer,
} from "@/components/organisms/o-point-detail";
import {
  mapPointDetailToUI,
  mapTitleRecentValueChange,
} from "@/components/organisms/o-point-detail/o-point-detail-helper";
import { ROUTES, searchParams } from "@/lib/configs";
import { usePointListDetailQuery } from "@/services/hooks/use-list-points";

export default function PointDetailPage() {
  const { t } = useTranslation("list");
  const [params] = useQueryStates(searchParams);

  const { data: pointInfoDetail } = usePointListDetailQuery({
    pointId: params.pid,
  });
  const dataPointDetail = useMemo(() => {
    if (!pointInfoDetail) return null;
    return mapPointDetailToUI(pointInfoDetail);
  }, [pointInfoDetail]);

  return (
    <div className="flex w-full flex-col">
      <div className="flex w-full flex-col gap-8">
        {/* Basic Info and Chart Row */}
        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-[minmax(450px,480px)_1fr]">
          <OPointDetailBasicInfo basicInfo={dataPointDetail?.basicInfo} />
          <div>
            <H6 className="pb-2">
              {mapTitleRecentValueChange(dataPointDetail?.basicInfo.pointType ?? "", t).title}
            </H6>
            <PointDetailRecentValueChangeRenderer
              measurementInfo={dataPointDetail?.measurementInfo ?? null}
              showInfomation={
                mapTitleRecentValueChange(dataPointDetail?.basicInfo.pointType ?? "", t)
                  .showInfomation
              }
              pointType={dataPointDetail?.basicInfo?.pointType ?? ""}
              pointName={dataPointDetail?.basicInfo?.pointName ?? ""}
              pointUnit={dataPointDetail?.measurementInfo?.dataUnit ?? ""}
              dataDate={dataPointDetail?.measurementInfo?.dataDate ?? []}
            />
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-[minmax(450px,480px)_1fr]">
          {/* Left Column: Status and Alarm Settings */}
          <div className="flex flex-col gap-6">
            <OPointDetailStatus
              pointLock={dataPointDetail?.statusInfo.pointLock}
              pointSecession={dataPointDetail?.statusInfo.pointSecession}
            />
            <OPointDetailAlarmSettings alarmSettings={dataPointDetail?.alarmSettings} />
          </div>

          <OPointDetailMeasurement
            measurementInfo={dataPointDetail?.measurementInfo}
            pointStatus={dataPointDetail?.statusInfo}
          />
        </div>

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
