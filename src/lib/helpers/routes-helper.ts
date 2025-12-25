import { dashboardRouteConfig } from "../configs/routes";

import type { MenuList, RouteConfig } from "@/types";
import type { RouteObject } from "react-router";

export function generateRoutes(configs: RouteConfig[]): RouteObject[] {
  const routes: RouteObject[] = [];

  const processConfig = (config: RouteConfig) => {
    // Add route if component exists
    if (config.component) {
      const Component = config.component;
      routes.push({
        path: config.path,
        Component: Component,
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
      if (route.path === targetPath) return route;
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
  return new Set(
    menu?.flatMap(m =>
      m.menuItemList.map(i => i.menuItemId)
    )
  )
}

// Render sidebar by menu item form api
export function getSidebarRoutes(menu?: MenuList[]): RouteConfig[] {
  if (!menu) return []
  // Build a set of menuItemIds that the backend allows the user to access
  // Using Set for O(1) lookup
  const allowedMenuItemIds = getMenuItemIds(menu)

  return dashboardRouteConfig
    // 1. Keep only route groups that are allowed to appear in the sidebar (FE rule)
    .filter(route => route.showInSidebar)

    // 2. For each route group, filter its children based on backend menu permissions
    .map(route => {
      // Skip route groups without children
      if (!route.children) return null

      // Keep only children that:
      // - are allowed to be shown in the sidebar by FE (showInSidebar)
      // - are allowed by BE (menuItemId exists in menuList)
      const filteredChildren = route.children.filter(
        child =>
          child.showInSidebar &&
          allowedMenuItemIds.has(child.id)
      )

      // If no children remain after filtering,
      // do not display this group in the sidebar
      if (filteredChildren.length === 0) return null

      // Return the route group with filtered children
      return {
        ...route,
        children: filteredChildren,
      }
    })

    // 3. Remove null values returned for hidden route groups
    .filter(Boolean) as RouteConfig[]
}

// Check if path is active (including children)
export function isPathActive(
  currentPath: string,
  routePath: string,
  children?: RouteConfig[],
): boolean {
  if (currentPath === routePath) return true;
  if (children) {
    return children.some(
      (child) => currentPath === child.path || currentPath.startsWith(child.path + "/"),
    );
  }
  return currentPath.startsWith(routePath + "/");
}

// Get breadcrumb items from path
export function getBreadcrumbs(path: string): { title: string; path: string }[] {
  const breadcrumbs: { title: string; path: string }[] = [];

  const findBreadcrumbs = (routes: RouteConfig[], targetPath: string): boolean => {
    for (const route of routes) {
      if (route.path === targetPath) {
        breadcrumbs.push({ title: route.title, path: route.path });
        return true;
      }
      if (route.children) {
        if (findBreadcrumbs(route.children, targetPath)) {
          breadcrumbs.unshift({ title: route.title, path: route.path });
          return true;
        }
      }
    }
    return false;
  };

  findBreadcrumbs(dashboardRouteConfig, path);
  return breadcrumbs;
}
