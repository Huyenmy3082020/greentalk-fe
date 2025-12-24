import type { AIconType } from "@/components/atoms/a-icon/a-icon.types";
import type { ComponentType, LazyExoticComponent } from "react";

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;

export type ID = string | number;

export interface RouteConfig {
  id?: string | number;
  path: string;
  title: string;
  icon?: AIconType;
  description?: string;
  showInSidebar?: boolean;
  component?: LazyExoticComponent<ComponentType<unknown>>;
  children?: RouteConfig[];
  badge?: string | number;
}

export interface MenuItemList {
  menuItemId: number;
  menuItemName: string;
  menuItemUrl: string;
}
export interface MenuList {
  menuId: number;
  menuName: string;
  checked: string;
  menuItemList: MenuItemList[];
}
