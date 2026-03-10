import { createBrowserRouter, redirect, RouterProvider as ReactRouterProvider } from "react-router";

import ErrorBoundary from "@/app/error-boundary";
import SessionTimeout from "@/app/session-timeout";
import SystemError from "@/app/system-error";
import { DashboardLayout, RootLayout } from "@/layouts";
import { ROUTES, dashboardRoutes, authRoutes, DEFAULT_ROUTE, popupRoutes } from "@/lib/configs";
import { protectedRouteLoader, authRouteLoader } from "@/lib/loaders";

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    ErrorBoundary,
    children: [
      {
        path: ROUTES.DASHBOARD.ROOT,
        loader: protectedRouteLoader,
        Component: DashboardLayout,
        HydrateFallback: () => null,
        children: [
          {
            index: true,
            loader: () => redirect(DEFAULT_ROUTE),
          },
          ...dashboardRoutes.map((route) => ({
            ...route,
          })),
        ],
      },
      {
        children: [
          ...popupRoutes.map((route) => ({
            ...route,
          })),
        ],
      },
      {
        path: ROUTES.AUTH.ROOT,
        loader: authRouteLoader,
        children: [
          {
            index: true,
            loader: () => redirect(ROUTES.AUTH.LOGIN),
          },
          ...authRoutes.map((route) => ({
            ...route,
            loader: authRouteLoader,
          })),
        ],
      },
      {
        path: ROUTES.SESSION_TIMEOUT,
        Component: SessionTimeout,
      },
      {
        path: ROUTES.SYSTEM_ERROR,
        Component: SystemError,
      },
      {
        path: "*",
        Component: SystemError,
      },
    ],
  },
]);

const RouterProvider = () => {
  return <ReactRouterProvider router={router} />;
};

export default RouterProvider;
