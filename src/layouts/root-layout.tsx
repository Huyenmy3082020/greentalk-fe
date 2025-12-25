import React from "react";
import { Outlet } from "react-router";

export function RootLayout() {
  return (
    <React.Suspense>
      <Outlet />
    </React.Suspense>
  );
}
