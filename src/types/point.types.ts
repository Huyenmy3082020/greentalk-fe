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
