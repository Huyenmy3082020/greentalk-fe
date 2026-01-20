export interface User {
  userId: string;
  userName: string;
  mailAddress: string;
  alertPopup: boolean;
}

export const UserRole = {
  ADMINISTRATOR: 0,
  SUPER_USER: 100,
  USER: 200,
  SIMPLE_USER: 300,
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const USER_ROLE_LABELS = {
  [UserRole.ADMINISTRATOR]: { ja: "管理者権限", en: "Administrator" },
  [UserRole.SUPER_USER]: { ja: "スーパーユーザー権限", en: "SuperUser" },
  [UserRole.USER]: { ja: "ユーザ権限", en: "User" },
  [UserRole.SIMPLE_USER]: { ja: "シンプルユーザ権限", en: "SimpleUser" },
} as const;
