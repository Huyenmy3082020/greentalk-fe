import { OPointDetailColumnChart } from "./o-point-detail-barchart";
import { OPointDetailChart } from "./o-point-detail-chart";
import { OPointDetailTable } from "./o-point-detail-table";

import { PointView, type PointMeasurementInfo, type PointViewType } from "@/types";

type Props = {
  measurementInfo: PointMeasurementInfo | null;
  showInfomation: PointViewType | null;
  pointType: string;
  pointName: string;
  pointUnit: string;
};
export function PointDetailRecentValueChangeRenderer({
  measurementInfo,
  showInfomation,
  pointType,
  pointName,
  pointUnit,
}: Props) {
  console.log(measurementInfo);
  switch (showInfomation) {
    case PointView.BAR_CHART:
      return (
        <OPointDetailColumnChart
          arrayValue={measurementInfo?.arrayValue ?? []}
          arrayTime={measurementInfo?.arrayTime ?? []}
          dataDate={measurementInfo?.dataDate ?? []}
          dataUnit={pointUnit ?? ""}
          pointName={pointName ?? ""}
        />
      );
    case PointView.LINE_CHART:
      return (
        <OPointDetailChart dataChart={measurementInfo ?? undefined} pointName={pointName ?? ""} />
      );

    case PointView.TABLE_DO_DI:
    case PointView.TABLE_AO_AI:
      return (
        <OPointDetailTable data={measurementInfo?.tableData ?? []} pointType={pointType ?? ""} />
      );

    default:
      return null;
  }
}
