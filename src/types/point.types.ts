export type PointType = "Ai" | "Do" | "Pi" | "Ao";

export type OperationStatus =
  | "正常" // Normal
  | "異常" // Error
  | "通信異常" // Communication error
  | "Do:ON"
  | "Do:OFF";

export type Point = {
  id?: string;
  pointName: string; // ポイント名称
  type: PointType; // 種類
  operationStatus: OperationStatus; // 動作状態
  measuredValue?: number | null; // 計測値
  measuredValueWithUnit?: string; // 計測値／設定値 (ex: "45.0 [Hz]")
  controlLock?: boolean | null; // 操作ロック
  deviceRecognition?: string | null; // 機器認識
  alarm?: string | null; // 警報
  lastUpdatedAt: string; // 最新データ取得日時 (ISO string)
  weighing: string; // 計量値
};

export type PointInfo = {
  id: number; // ポイントID
  name: string; // ポイント名称
  type: string; // ポイント種別
  unit: string; // 単位
  device: string; // デバイス／PCL情報
  demand: string; // 計算順序
  isSelected?: boolean;
  groupId: string;
};

export interface PointInfoUpsertPayload {
  name: string;
  type: string;
  unit: string;
  device: string;
  demand: string;
  groupId: string;
}

export type FilterPoint = {
  groupId: PointInfo["groupId"];
  type: PointInfo["type"][];
  unit: PointInfo["unit"][];
};
