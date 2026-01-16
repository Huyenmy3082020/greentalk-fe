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
