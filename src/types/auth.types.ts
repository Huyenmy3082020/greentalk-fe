import type { Profile } from "./account.types";
import type { MenuList } from "./common.types";

export interface LoginRequest {
  userId: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  userId: string;
  username: string;
  menuItemId: number;
  menuItemUrl: string;
  menuItemName: string;
  menuList: MenuList[];
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface AuthState {
  user: Profile | null;
  isAuthenticated?: boolean;
  path: string;
  rememberMe: boolean;
  routes?: MenuList[];
}

export interface AuthActions {
  setUser: (user: Profile | null) => void;
  loginStore: (payload: AuthState) => void;
  logoutStore: () => void;
  setRoutes: (menu: MenuList[]) => void;
  clearAuthStorage: () => void;
  hydrate: (payload: Partial<AuthState>) => void;
}
