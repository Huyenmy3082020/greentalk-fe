import type { MetadataInput } from "./metadata.types";
import type { AIconType } from "@/components/atoms/a-icon/a-icon.types";
import type { ComponentType, LazyExoticComponent } from "react";

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;
export type ValueOf<T> = T[keyof T];

export type ID = string | number;

export type RouteTitleContext = {
  pathname: string;
  search: string;
};
export interface RouteConfig {
  /**
   * Unique identifier of the route.
   *
   * IMPORTANT:
   * - This id is the contract between Frontend and Backend.
   * - It MUST match `menuId` / `menuItemId` returned by the backend.
   * - Do NOT change this value arbitrarily.
   * - Changing this id will break:
   *   - menu authorization
   *   - sidebar visibility
   *   - route access control
   */
  id: number;
  /**
   * Parent menu ID reference.
   * Used to match child routes with their parent menu.
   * Only present in child routes.
   */
  menuId?: number;
  /**
   * URL path of the route.
   * Example: "/demand30"
   */
  path: string;
  /**
   * i18n key for the route title.
   * Used for sidebar labels, breadcrumbs, page titles, etc.
   */
  title?: string;
  sidebarTitle?: string;
  /**
   * Optional breadcrumb title override.
   * If provided, it will be used by breadcrumbs/page header instead of `title`.
   */
  breadcrumbTitle?: string;
  /**
   * Optional dynamic breadcrumb title resolver.
   * Useful when the same path needs different breadcrumb titles based on query params.
   */
  getBreadcrumbTitle?: (ctx: RouteTitleContext) => string;
  getTitle?: (ctx: RouteTitleContext) => string;
  /**
   * Optional icon displayed in the sidebar.
   * Usually defined at the parent (group) level.
   */
  icon?: AIconType;
  /**
   * Optional description of the route.
   * Can be used for tooltips or documentation.
   */
  description?: string;
  /**
   * Whether this route should appear in the sidebar.
   *
   * NOTE:
   * - This is a frontend-only visibility rule.
   * - Even if true, the route will NOT be shown unless
   *   the backend also allows access via menuList.
   */
  showInSidebar?: boolean;
  /**
   * React component associated with this route.
   * Usually defined on leaf routes (children).
   */
  component?: LazyExoticComponent<ComponentType<unknown>>;
  /**
   * Nested child routes.
   * Parent routes usually represent sidebar groups.
   */
  children?: RouteConfig[];
  /**
   * Optional badge value shown in the sidebar
   * (e.g. notification count, "NEW", etc.).
   */
  badge?: string | number;

  /**
   * Optional SEO metadata for this route.
   * If omitted, we will still use `title` as the default `titleKey`.
   */
  seo?: MetadataInput;

  /**
   * Optional no need to login
   */
  noLogin?: boolean;
}

export interface MenuItem {
  menuItemId: number;
  menuItemName: string;
  menuItemUrl: string;
}
export interface MenuList {
  menuId: number;
  menuName: string;
  checked: string;
  menuItemList: MenuItem[];
}
