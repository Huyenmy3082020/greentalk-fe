import React from "react";
import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { ALogo } from "@/components/atoms/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { Content1, H1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { useAuth } from "@/services/hooks";

const ErrorBoundary = () => {
  const error = useRouteError();
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const { logout, isAuthenticated, isLoggingOut } = useAuth();

  // Extract error info based on error type
  const getErrorInfo = () => {
    if (isRouteErrorResponse(error)) {
      return {
        title: `${error.status} ${error.statusText}`,
        errorId: String(error.status),
        message: error.data
          ? JSON.stringify(error.data, null, 2)
          : t("errorBoundary.routeErrorLabel"),
      };
    }

    // For unexpected errors
    const errorObj = error as Error;
    return {
      title: t("systemError.title"),
      errorId: errorObj?.name || t("errorBoundary.unexpectedLabel"),
      message: errorObj?.message || t("errorBoundary.tryAgain"),
    };
  };

  const { title, errorId, message } = getErrorInfo();
  const handleBackToLogin = async () => {
    navigate(ROUTES.AUTH.LOGIN, { replace: true });
  };

  React.useEffect(() => {
    if (!isAuthenticated) return;
    logout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Header */}
      <header className="flex h-[var(--header-height)] items-center pt-8 pl-8">
        <ALogo size="sm" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center space-y-6">
        <H1 className="text-center text-primary" style={{ fontSize: "64px", lineHeight: "1.2" }}>
          {title}
        </H1>

        <div className="space-y-6 text-center">
          <H6 className="leading-7 font-normal">{t("systemError.description")}</H6>
          <H6 className="leading-7 font-normal">{t("systemError.description1")}</H6>
        </div>

        <div className="w-full max-w-2xl rounded-md bg-background p-4 text-sm ">
          <div className="mb-2 flex gap-4 pb-4">
            <Subtitle1 className="font-semibold">{t("systemError.errorId")}</Subtitle1>
            <Content1 className="text-muted-foreground pl-8">{errorId}</Content1>
          </div>

          <div className="relative w-full ">
            <div className="absolute -top-2 left-3 bg-background px-1 text-xs text-muted-foreground">
              Exception
            </div>

            <Subtitle1 className="h-[200px] overflow-auto rounded-md border border-border px-3 py-2 text-sm leading-6 whitespace-normal font-normal">
              {message}
            </Subtitle1>
          </div>
        </div>
        <AButton
          variant="default"
          size="lg"
          className="mt-2"
          style={{ minWidth: "300px" }}
          onClick={handleBackToLogin}
          loading={isLoggingOut}
        >
          {t("button.backToLogin")}
        </AButton>
      </main>

      <footer className="flex h-16 items-center justify-center text-sm font-semibold tracking-widest">
        <ALogoCompany />
      </footer>
    </div>
  );
};

export default ErrorBoundary;
