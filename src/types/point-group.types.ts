export type PointGroup = {
  id: number;
  name: string;
};
export type PointGroupList = {
  groupId: string;
  groupKind: string;
  groupName: string;
  notes: string;
  children?: PointGroupList[];
};
export type PointGroupFormData = {
  groupType: "main" | "sub";
  groupName: string;
  groupDescription: string;
  mainGroupId?: string;
  parentGroupId?: string;
};
export interface PointGroupPoint {
  groupId: string;
  pointId: string;
  pointName: string;
}
export interface PointTableRow {
  pointId: string;
  pointName: string;
  dataType: string;
  unit: string;
}
