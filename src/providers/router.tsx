import { createBrowserRouter, RouterProvider as ReactRouterProvider, redirect } from "react-router";

import ErrorBoundary from "@/app/error-boundary";
import NotFound from "@/app/not-found";
import { ProtectedLayout, AuthLayout } from "@/layouts";
import { ROUTES } from "@/lib/configs";
import { dashboardRoutes, authRoutes, DEFAULT_ROUTE } from "@/lib/configs/routes";

const router = createBrowserRouter([
  {
    path: ROUTES.ROOT,
    ErrorBoundary,
    children: [
      {
        index: true,
        loader: () => {
          return redirect(ROUTES.DASHBOARD.ROOT);
        },
      },
      {
        path: ROUTES.DASHBOARD.ROOT,
        Component: ProtectedLayout,
        children: [
          {
            index: true,
            loader: () => {
              return redirect(DEFAULT_ROUTE);
            },
          },
          ...dashboardRoutes,
        ],
      },
      {
        path: ROUTES.AUTH.ROOT,
        Component: AuthLayout,
        children: [
          {
            index: true,
            loader: () => {
              return redirect(ROUTES.AUTH.LOGIN);
            },
          },
          ...authRoutes,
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
