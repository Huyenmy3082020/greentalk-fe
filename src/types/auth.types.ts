import type { MenuItemList } from "./common.types";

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
  menuList: MenuItemList[];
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
}

export interface AuthActions {
  setUser: (user: User | null) => void;
  login: (data: AuthState) => void;
  logout: () => void;
}
