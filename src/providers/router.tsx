import { createBrowserRouter, redirect, RouterProvider as ReactRouterProvider } from "react-router";

import ErrorBoundary from "@/app/error-boundary";
import NotFound from "@/app/not-found";
import { RootLayout, DashboardLayout } from "@/layouts";
import { ROUTES } from "@/lib/configs";
import { dashboardRoutes, authRoutes, DEFAULT_ROUTE } from "@/lib/configs/routes";
import { protectedRouteLoader, authRouteLoader } from "@/lib/helpers/route-loaders";

const router = createBrowserRouter([
  {
    path: ROUTES.ROOT,
    ErrorBoundary,
    Component: RootLayout,
    children: [
      {
        index: true,
        loader: () => redirect(DEFAULT_ROUTE),
      },
      {
        path: ROUTES.DASHBOARD.ROOT,
        loader: protectedRouteLoader,
        Component: DashboardLayout,
        children: [
          {
            index: true,
            loader: () => redirect(DEFAULT_ROUTE),
          },
          ...dashboardRoutes.map((route) => ({
            ...route,
            loader: protectedRouteLoader,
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
      { path: "*", Component: NotFound },
    ],
  },
]);

const RouterProvider = () => {
  return <ReactRouterProvider router={router} />;
};

export default RouterProvider;
