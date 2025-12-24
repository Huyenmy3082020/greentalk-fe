import React from "react";
import { Navigate, Outlet } from "react-router";

import { APageLoading } from "@/components/atoms/a-loading/a-page-loading";
import { useAuth } from "@/services/hooks";

/**
 * Auth Layout - For auth pages (login, register, etc.)
 * No sidebar, full-page layout
 * If logged in -> redirect to dashboard
 */
export function AuthLayout() {
  const { isAuthenticated, isLoading, path } = useAuth();
  // Show loading while checking auth state
  if (isLoading) {
    return <APageLoading />;
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated) {
    return <Navigate to={path} replace />;
  }

  // User is not authenticated - render auth pages
  return (
    <div className="min-h-screen bg-background">
      <React.Suspense fallback={<APageLoading />}>
        <Outlet />
      </React.Suspense>
    </div>
  );
}
