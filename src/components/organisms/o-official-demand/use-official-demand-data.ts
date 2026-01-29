import { useState, useEffect, useCallback } from "react";

import {
  OfficialDemandChartColor,
  type ActualData,
  type AnticipationData,
  type OfficialDemandChartColorsType,
  type PointInfo,
  type PowerUsageData,
} from "@/types";

// Mock data for demonstration
const mockPoints: Partial<PointInfo>[] = [
  { pointId: 1, pointName: "積算電力量" },
  { pointId: 2, pointName: "積算電力量1" },
  { pointId: 3, pointName: "積算電力量2" },
];

const generateMockActualData = (): ActualData => {
  return {
    pointName: "積算電力量",
    actualSelectedDate1: "2026-01-28",

    arrayValueActual1: [
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
    ],

    arrayValueActual0: [
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9, 99999.9,
      99999.9, 99999.9, 99999.9,
    ],

    actualDate: "1月29日",
    ngReason: "success",

    arrayActualHH: [
      "00時",
      "00時30分",
      "01時",
      "01時30分",
      "02時",
      "02時30分",
      "03時",
      "03時30分",
      "04時",
      "04時30分",
      "05時",
      "05時30分",
      "06時",
      "06時30分",
      "07時",
      "07時30分",
      "08時",
      "08時30分",
      "09時",
      "09時30分",
      "10時",
      "10時30分",
      "11時",
      "11時30分",
      "12時",
      "12時30分",
      "13時",
      "13時30分",
      "14時",
      "14時30分",
      "15時",
      "15時30分",
      "16時",
      "16時30分",
      "17時",
      "17時30分",
      "18時",
      "18時30分",
      "19時",
      "19時30分",
      "20時",
      "20時30分",
      "21時",
      "21時30分",
      "22時",
      "22時30分",
      "23時",
      "23時30分",
    ],

    pointId: 8,
    unitActual: "kW",
    nameActual: "積算電力量",
    actualCount: 2,

    arrayDesiredValueActual: [
      700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700, 700,
    ],
  };
};

const generateMockPowerUsageData = (): PowerUsageData => {
  const hourlyData: PowerUsageData["hourlyData"] = [];
  const now = new Date();

  // Generate data for last 10 days (240 hours)
  for (let dayOffset = 9; dayOffset >= 0; dayOffset--) {
    for (let hour = 0; hour < 24; hour++) {
      const date = new Date(now);
      date.setDate(date.getDate() - dayOffset);
      date.setHours(hour, 0, 0, 0);

      const month = date.getMonth() + 1;
      const day = date.getDate();
      const label = `${month}-${String(day).padStart(2, "0")}\n${String(hour).padStart(2, "0")}時`;

      // Generate realistic power consumption pattern
      const baseValue = 30000 + Math.random() * 40000;
      const timeMultiplier = hour >= 8 && hour <= 20 ? 1.5 : 0.7;
      const value = Math.round(baseValue * timeMultiplier);

      hourlyData.push({
        label,
        value,
        timestamp: date,
      });
    }
  }

  return {
    pointName: "積算電力量",
    unit: "kWh",
    hourlyData,
  };
};

export function useOfficialDemandData() {
  const [selectedPoint, setSelectedPoint] = useState<string>(String(mockPoints[0]?.pointId));
  const [points] = useState<Partial<PointInfo>[]>(mockPoints);
  const [anticipationData, setAnticipationData] = useState<AnticipationData | null>(null);
  const [actualData, setActualData] = useState<ActualData | null>(null);
  const [powerUsageData, setPowerUsageData] = useState<PowerUsageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [colors] = useState<OfficialDemandChartColorsType>(OfficialDemandChartColor);

  const loadData = useCallback(() => {
    setIsLoading(true);

    // Simulate API call delay
    setTimeout(() => {
      setAnticipationData({
        pointName: "積算電力量",
        arrayValueAnticipation: [
          100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100,
          100, 100, 100,
        ],
        anticipationTo: "19:00",
        Interval: "1800kW",
        desiredValue: "700.0kW",
        ngReason: "success",
        anticipationFrom: "18:30",
        pointId: 8,
        anticipationValue: "―kW",
        curMonth: "01",
        aiValue: "－",
        nameAnticipation: "anticipation",
        curYear: "2026",
        rate: "100.0",
        curMinute: "56",
        curHour: "18",
        arrayXAxisAnticipation: [
          "0%",
          "5%",
          "10%",
          "15%",
          "20%",
          "25%",
          "30%",
          "35%",
          "40%",
          "45%",
          "50%",
          "55%",
          "60%",
          "65%",
          "70%",
          "75%",
          "80%",
          "85%",
          "90%",
          "95%",
          "100%",
        ],
        piValue: "99999.9kW",
        curDay: "28",
      });

      setActualData(generateMockActualData());
      setPowerUsageData(generateMockPowerUsageData());
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  const selectPoint = useCallback((pointId: string) => {
    setSelectedPoint(pointId);
  }, []);

  return {
    points,
    selectedPoint,
    selectPoint,
    status,
    anticipationData,
    actualData,
    powerUsageData,
    isLoading,
    colors,
    refreshData: loadData,
  };
}
