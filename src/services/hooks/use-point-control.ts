import { useQuery } from "@tanstack/react-query";

import { pointControlService } from "../api";

import type { ControlListPoint } from "@/types";

import { QUERY_KEYS } from "@/lib/configs";

/**
 * Description: Mock data for the control list when API is unavailable.
 */
const MOCK_CONTROL_LIST: ControlListPoint[] = [
  {
    pointId: "13",
    pointType: "Do",
    pointName: "テストDo2",
    surveillance: "上下限監視",
    controlValue: "ON",
    surveillancePointId: "101",
    authorityFlag: "1",
  },
  {
    pointId: "2",
    pointType: "Pi",
    pointName: "テストPi1",
    surveillance: "サイクル監視",
    controlValue: "OFF",
    surveillancePointId: "102",
    authorityFlag: "1",
  },
  {
    pointId: "3",
    pointType: "Ai",
    pointName: "温度センサー01",
    surveillance: "上下限監視",
    controlValue: "25.5",
    surveillancePointId: "103",
    authorityFlag: "1",
  },
  {
    pointId: "4",
    pointType: "Ai Enum",
    pointName: "圧力センサー02",
    surveillance: "スケジュール監視",
    controlValue: "1.2",
    surveillancePointId: "104",
    authorityFlag: "0",
  },
  {
    pointId: "5",
    pointType: "Do",
    pointName: "ポンプ制御01",
    surveillance: "サイクル監視",
    controlValue: "ON",
    surveillancePointId: "105",
    authorityFlag: "1",
  },
  {
    pointId: "6",
    pointType: "Pi",
    pointName: "流量計測03",
    surveillance: "上下限監視",
    controlValue: "150",
    surveillancePointId: "106",
    authorityFlag: "1",
  },
  {
    pointId: "7",
    pointType: "Ai",
    pointName: "湿度センサー04",
    surveillance: "ー",
    controlValue: "65.0",
    surveillancePointId: "107",
    authorityFlag: "0",
  },
  {
    pointId: "8",
    pointType: "Do",
    pointName: "バルブ制御02",
    surveillance: "上下限監視",
    controlValue: "OFF",
    surveillancePointId: "108",
    authorityFlag: "1",
  },
];

/**
 * Description: Hook to fetch point control list info.
 * Falls back to mock data when API returns empty.
 * @returns {object} - Query result with data array, loading state, and refetch.
 */
export const usePointControlListInfo = () => {
  const query = useQuery<ControlListPoint[]>({
    queryKey: QUERY_KEYS.POINT_CONTROL.GET_LIST,
    queryFn: () => pointControlService.getPointControlListInfo(),
    staleTime: 5 * 60 * 1000,
  });

  return {
    data: query.data && query.data.length > 0 ? query.data : MOCK_CONTROL_LIST,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
