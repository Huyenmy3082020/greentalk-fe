import { Navigate, useLocation } from "react-router";

import { APageLoading } from "@/components/atoms/a-loading";
import { DashboardLayout } from "@/layouts";
import { ROUTES } from "@/lib/configs";
import { useAuth } from "@/services/hooks";

/**
 * Protected Layout - Protect routes that require authentication
 * If not logged in -> redirect to login
 * If logged in -> render DashboardLayout with sidebar
 */
export function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading while checking auth state
  if (isLoading) {
    return <APageLoading />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Save intended destination for redirect after login
    return <Navigate to={ROUTES.AUTH.LOGIN} state={{ from: location }} replace />;
  }

  // User is authenticated - render the protected content
  return <DashboardLayout />;
}
