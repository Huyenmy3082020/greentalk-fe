export const UserRole = {
  ADMINISTRATOR: 0,
  SUPER_USER: 100,
  USER: 200,
  SIMPLE_USER: 300,
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const USER_ROLE_LABELS = {
  [UserRole.ADMINISTRATOR]: "roles.administrator",
  [UserRole.SUPER_USER]: "roles.superUser",
  [UserRole.USER]: "roles.user",
  [UserRole.SIMPLE_USER]: "roles.simpleUser",
} as const;
