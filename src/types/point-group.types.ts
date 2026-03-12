export type PointGroup = {
  id: number;
  name: string;
};
export type PointGroupFormData = {
  groupType: GroupTypeValueType;
  groupName: string;
  groupDescription: string;
  mainGroupId?: string | null;
  parentGroupId?: string | null;
};
export interface PointGroupPoint {
  groupId: string;
  pointId: string;
  pointName: string;
}

/** Request body for create/update point group */
export interface PointGroupRegistrationRequest {
  groupId?: number;
  groupKind?: string;
  groupName: string;
  note?: string;
  mainGroupId: number | null;
  upperGroupId: number | null;
  delete?: string;
}

/** Response from create/update point group */
export interface PointGroupRegistrationResponse {
  groupId: number;
  groupKind: string;
  groupName: string;
  note: string;
  mainGroupId: number;
  upperGroupId: number;
  delete: string;
}

/** Request body for registering points to a group */
export interface PointListRegisterRequest {
  groupId: number;
  pointIds: number[];
}

/** Query params for searching point groups */
export interface PointGroupSearchParams {
  groupId?: number;
  groupName?: string;
}

/** Response item from point group search */
export interface PointGroupInfoResponse {
  groupId: number;
  groupKind: string;
  groupName: string;
  registerPointNumber: number;
  delete: number;
  registerPointList: PointInfoResponse[];
  note: string;
}

/** Query params for getting upper groups */
export interface PointGroupUpperGroupsParams {
  mainGroupId?: number;
  groupId?: number;
  create?: boolean;
}

/** Group master response (used for main groups and upper groups) */
export interface GroupMasterResponse {
  id: number;
  name: string;
}

/** Query params for getting point register list */
export interface PointRegisterListParams {
  groupId: number;
  pointName?: string;
  dataTypeNumber?: number;
  registered: boolean;
}

export type PointRegisterListFilter = Omit<PointRegisterListParams, "groupId" | "registered">;

/** Response item from point register list */
export interface GroupPointResponse {
  pointId: number;
  pointName: string;
  pointType: string;
  pointUnit: string;
}

/** Point info response */
export interface PointInfoResponse {
  pointId: number;
  pointName: string;
}

/** Query params for getting main groups */
export interface PointGroupMainGroupsParams {
  create?: boolean;
  groupId?: number;
}

/** Data type response from point-group/get-data-type-list */
export interface PointGroupDataTypeResponse {
  dataTypeNumber: number;
  dataTypeName: string;
}

export const PointGroupEditMod = {
  REGISTER: "register",
  EDIT: "edit",
};
export const GroupTypeValue = {
  SUB: "Sub",
  MAIN: "main",
};

export type PointGroupTreeData = {
  groupId: number | undefined;
  pointId: number | undefined;
  name: string;
};
export type GroupTypeValueType = (typeof GroupTypeValue)[keyof typeof GroupTypeValue];

export type PointGroupEditModType = (typeof PointGroupEditMod)[keyof typeof PointGroupEditMod];
