import type { PointTableRow } from "@/types";

import { OGroupPointConnect } from "@/components/organisms/o-group-point-connect/o-group-point-connect";

const REGISTERED_POINTS: PointTableRow[] = [
  { pointId: "10", pointName: "周波数", dataType: "周波数", unit: "kWh" },
  { pointId: "5", pointName: "温度", dataType: "有効電力", unit: "Wh" },
  { pointId: "4", pointName: "力率", dataType: "状態値", unit: "%" },
  { pointId: "2", pointName: "電流", dataType: "周波数", unit: "Hz" },
];

const SELECTABLE_POINTS: PointTableRow[] = [
  { pointId: "8", pointName: "温度", dataType: "電圧", unit: "V" },
  { pointId: "11", pointName: "有効電力", dataType: "電流", unit: "A" },
  { pointId: "12", pointName: "消費電力", dataType: "電力量", unit: "kWh" },
];

export default function PointGroupSettingsPage() {
  return (
    <OGroupPointConnect
      initialRegisterData={REGISTERED_POINTS}
      initialSelectData={SELECTABLE_POINTS}
    />
  );
}
