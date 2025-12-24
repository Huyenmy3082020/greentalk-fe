import { dashboardRouteConfig } from "../configs/routes";

import type { RouteConfig } from "@/types";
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

export function getSidebarRoutes(): RouteConfig[] {
  return dashboardRouteConfig.filter((route) => route.showInSidebar);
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
