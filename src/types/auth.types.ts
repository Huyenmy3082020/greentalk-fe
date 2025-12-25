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

export interface User {
  userId: string;
  username: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated?: boolean;
  path: string;
  rememberMe: boolean;
  routes?: MenuList[];
}

export interface AuthActions {
  setUser: (user: User | null) => void;
  login: (payload: AuthState) => void;
  logout: () => void;
  setRoutes: (menu: MenuList[]) => void;
  clearAuthStorage: () => void;
  hydrate: (payload: Partial<AuthState>) => void;
}
