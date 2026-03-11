import { matchPath, type RouteObject } from "react-router";

import { dashboardRouteConfig } from "../configs/routes";

import type { ABreadcrumbItem } from "@/components/atoms/a-breadcrumb";
import type { MenuList, RouteConfig } from "@/types";

import { useRouteSearchStore } from "@/stores";

export function generateRoutes(configs: RouteConfig[]): RouteObject[] {
  const routes: RouteObject[] = [];

  const processConfig = (config: RouteConfig) => {
    // Add route if component exists
    if (config.component) {
      const Component = config.component;
      routes.push({
        path: config.path,
        Component: Component,
        handle: {
          seo: {
            titleKey: config.seo?.titleKey ?? config.title,
            description: config.seo?.description,
            descriptionKey: config.seo?.descriptionKey,
            canonicalUrl: config.seo?.canonicalUrl,
            canonicalPath: config.seo?.canonicalPath,
            robots: config.seo?.robots,
            og: config.seo?.og,
            twitter: config.seo?.twitter,
            meta: config.seo?.meta,
            // allow direct title override (rare)
            title: config.seo?.title,
          },
        },
      });
    }

    // Process children
    if (config.children) {
      config.children.forEach(processConfig);
    }
  };

  configs.forEach(processConfig);
  return routes;
}

export function getRouteByPath(path: string): RouteConfig | undefined {
  const findRoute = (routes: RouteConfig[], targetPath: string): RouteConfig | undefined => {
    for (const route of routes) {
      if (matchPath({ path: route.path, end: true }, targetPath)) return route;
      if (route.children) {
        const found = findRoute(route.children, targetPath);
        if (found) return found;
      }
    }
    return undefined;
  };
  return findRoute(dashboardRouteConfig, path);
}

export function getRouteById(pathId: number): RouteConfig | undefined {
  const findRoute = (routes: RouteConfig[], targetPathId: number): RouteConfig | undefined => {
    for (const route of routes) {
      if (route.id === targetPathId) return route;
      if (route.children) {
        const found = findRoute(route.children, targetPathId);
        if (found) return found;
      }
    }
    return undefined;
  };
  return findRoute(dashboardRouteConfig, pathId);
}

export function getMenuItemIds(menu: MenuList[]) {
  return new Set(menu?.flatMap((m) => m.menuItemList.map((i) => i.menuItemId)));
}

export function getMenuIds(menu: MenuList[]) {
  return new Set(menu?.map((m) => m.menuId));
}

type RouteTitleContext = {
  pathname: string;
  search: string;
};

export function resolveBreadcrumbTitle(route?: RouteConfig, ctx?: RouteTitleContext): string {
  if (!route) return "";
  const context = ctx ?? { pathname: route.path, search: "" };
  return route.getBreadcrumbTitle?.(context) ?? route.breadcrumbTitle ?? route.sidebarTitle ?? "";
}

export function resolveRouteTitle(route?: RouteConfig, ctx?: RouteTitleContext): string {
  if (!route) return "";
  const context = ctx ?? { pathname: route.path, search: "" };
  return route.getBreadcrumbTitle?.(context) ?? route.title ?? "";
}

export function getRememberedRouteSearch(pathname: string): string {
  return useRouteSearchStore.getState().getRememberedSearch(pathname);
}

export function getRouteTitle(pathname: string, search = ""): string {
  const route = getRouteByPath(pathname);
  return resolveRouteTitle(route, { pathname, search });
}

// Render sidebar by menu item form api
export function getSidebarRoutes(menu?: MenuList[]): RouteConfig[] {
  if (!menu) return [];
  // Build a set of menuItemIds that the backend allows the user to access
  // Using Set for O(1) lookup
  const allowedMenuItemIds = getMenuItemIds(menu);

  return (
    dashboardRouteConfig
      // 1. Keep only route groups that are allowed to appear in the sidebar (FE rule)
      .filter((route) => route.showInSidebar)

      // 2. For each route group, filter its children based on backend menu permissions
      .map((route) => {
        // Skip route groups without children
        if (!route.children) return null;

        // Keep only children that:
        // - are allowed to be shown in the sidebar by FE (showInSidebar)
        // - are allowed by BE (menuItemId exists in menuList)
        const filteredChildren = route.children.filter(
          (child) => child.showInSidebar && allowedMenuItemIds.has(child.id),
        );

        // If no children remain after filtering,
        // do not display this group in the sidebar
        if (filteredChildren.length === 0) return null;

        // Return the route group with filtered children
        return {
          ...route,
          children: filteredChildren,
        };
      })

      // 3. Remove null values returned for hidden route groups
      .filter(Boolean) as RouteConfig[]
  );
}

// Check if path is active (including children)
export function isPathActive(
  currentPath: string,
  routePath: string,
  children?: RouteConfig[],
): boolean {
  if (currentPath === routePath || currentPath.startsWith(routePath + "/")) return true;
  if (children) {
    return children.some(
      (child) => currentPath === child.path || currentPath.startsWith(child.path + "/"),
    );
  }
  return currentPath.startsWith(routePath + "/");
}

/**
 * Build breadcrumb items for a location.
 * @param pathname - current location pathname (no query string)
 * @param search - current location search string (e.g. "?cid=1")
 */
export function getBreadcrumbs(pathname: string, search = ""): ABreadcrumbItem[] {
  const breadcrumbs: ABreadcrumbItem[] = [];

  const buildBreadcrumbItem = (route: RouteConfig, targetPathname: string): ABreadcrumbItem => {
    const routeSearch =
      route.path === targetPathname ? search : getRememberedRouteSearch(route.path);

    return {
      title: resolveBreadcrumbTitle(route, { pathname: route.path, search: routeSearch }),
      path: routeSearch ? `${route.path}${routeSearch}` : route.path,
    };
  };

  const findBreadcrumbs = (routes: RouteConfig[], targetPathname: string): boolean => {
    for (const route of routes) {
      if (matchPath({ path: route.path, end: true }, targetPathname)) {
        breadcrumbs.push(buildBreadcrumbItem(route, targetPathname));
        return true;
      }
      if (route.children && findBreadcrumbs(route.children, targetPathname)) {
        breadcrumbs.unshift(buildBreadcrumbItem(route, targetPathname));
        return true;
      }
    }
    return false;
  };

  findBreadcrumbs(dashboardRouteConfig, pathname);
  return breadcrumbs;
}

/**
 * Check if a path is allowed based on menu list permissions
 * @param path - The path to check
 * @param menuList - The menu list from backend
 * @returns true if the path is allowed, false otherwise
 */
export function isPathAllowed(path?: string, menuList?: MenuList[]): boolean {
  if (!path || !menuList) return false;

  // Find the route config for this path
  const route = getRouteByPath(path);
  if (!route) return false;
  if (route?.noLogin) return true;

  // Get allowed menu item IDs from menu list
  const allowedMenuItemIds = getMenuItemIds(menuList);
  const allowedMenuIds = getMenuIds(menuList);

  const allowed = route.menuId
    ? allowedMenuIds.has(route.menuId)
    : allowedMenuItemIds.has(route.id);

  // If route has component, it's a leaf route - check directly
  if (route.component) {
    return allowed;
  }

  // If route is a parent route (no component), check if any child route is allowed
  if (route.children && route.children.length > 0) {
    return route.children.some((child) => {
      // Check if child has component and is allowed
      const allowedChild = route.menuId
        ? allowedMenuIds.has(child.id)
        : allowedMenuItemIds.has(child.id);

      if (child.component && allowedChild) {
        return true;
      }
      // Recursively check nested children
      if (child.children) {
        return child.children.some((nestedChild) => nestedChild.component && allowedChild);
      }
      return false;
    });
  }

  return false;
}
