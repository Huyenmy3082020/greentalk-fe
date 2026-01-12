export type ControlListPoint = {
  pointId: string;
  pointType: string;
  pointName: string;
  surveillance: string;
  controlValue: string;
  surveillancePointId?: string;
  authorityFlag: "0" | "1";
};
