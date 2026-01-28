import { createBrowserRouter, redirect, RouterProvider as ReactRouterProvider } from "react-router";

import ErrorBoundary from "@/app/error-boundary";
import Forbidden from "@/app/forbidden";
import NotFound from "@/app/not-found";
import SystemError from "@/app/system-error";
import { DashboardLayout, RootLayout } from "@/layouts";
import { ROUTES } from "@/lib/configs";
import { dashboardRoutes, authRoutes, DEFAULT_ROUTE, popupRoutes } from "@/lib/configs/routes";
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
        path: "*",
        loader: () => redirect(ROUTES.NOT_FOUND),
      },
      {
        path: ROUTES.NOT_FOUND,
        Component: NotFound,
        handle: {
          seo: {
            titleKey: "notFound.noPage",
            descriptionKey: "notFound.noUrl",
            robots: { index: false, follow: false },
          },
        },
      },
      {
        path: ROUTES.FORBIDDEN,
        Component: Forbidden,
      },
      {
        path: ROUTES.SYSTEN_ERROR,
        Component: SystemError,
      },
      {
        path: ROUTES.SYSTEM_ERROR,
        Component: SystemError,
        handle: {
          seo: {
            titleKey: "systemError.title",
            descriptionKey: "systemError.description",
            robots: { index: false, follow: false },
          },
        },
      },
    ],
  },
]);

const RouterProvider = () => {
  return <ReactRouterProvider router={router} />;
};

export default RouterProvider;
