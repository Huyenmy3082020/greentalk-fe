import { useTranslation } from "react-i18next";

import { ALogo } from "@/components/atoms/a-logo/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { Text } from "@/components/atoms/a-typography";
import { OLoginForm } from "@/components/organisms/o-login/o-login-form";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { t } = useTranslation("auth");
  return (
    <div className="flex min-h-screen relative">
      <div className="w-full bg-[#47FB6E66] bg-[url(/images/login-bg.jpg)] bg-blend-overlay bg-cover bg-clip-border bg-origin-border bg-no-repeat"></div>
      <div
        className={cn(
          "absolute inset-0 ml-auto flex flex-col items-center justify-center bg-background p-6 lg:p-16 transition-all duration-200",
          "w-full md:w-1/2 lg:w-[605px]",
        )}
      >
        <div className="w-full space-y-6 mt-auto">
          {/* Logo */}
          <ALogo />
          {/* Subtitle */}
          <Text className="text-sm md:text-base">{t("title")}</Text>
          {/* Login Form */}
          <OLoginForm />
          {/* SEIKO Logo */}
        </div>
        <div className="flex justify-center mt-auto">
          <ALogoCompany size="lg" />
        </div>
      </div>
    </div>
  );
}
