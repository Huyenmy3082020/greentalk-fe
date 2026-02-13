import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { ALogo } from "@/components/atoms/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { H1, Subtitle1 } from "@/components/atoms/a-typography";
import { ROUTES } from "@/lib/configs";
import { useAuth } from "@/services/hooks";

const SessionTimeout = () => {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuth();

  const handleBack = () => {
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
          {t("sessionError.title")}
        </H1>

        <div className="space-y-2 text-center">
          <Subtitle1 className="leading-7">{t("sessionError.description")}</Subtitle1>
          <Subtitle1 className="leading-7">{t("sessionError.description1")}</Subtitle1>
        </div>

        <AButton
          variant="default"
          size="lg"
          className="mt-2"
          style={{ minWidth: "300px" }}
          onClick={handleBack}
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

export default SessionTimeout;
