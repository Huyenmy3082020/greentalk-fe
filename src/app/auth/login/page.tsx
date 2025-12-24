import { useTranslation } from "react-i18next";

import LoginBackground from "@/assets/images/login-bg.jpg";
import { ALogo } from "@/components/atoms/a-logo/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { Text } from "@/components/atoms/a-typography";
import { MSelectLanguage } from "@/components/molecules/m-select-language";
import { OLoginForm } from "@/components/organisms/o-login/o-login-form";

export default function LoginPage() {
  const { t } = useTranslation("auth");
  return (
    <div className="flex min-h-screen relative">
      <div className="hidden md:flex md:w-full xl:w-2/3 relative transition-all duration-200">
        <div className="absolute inset-0 h-full bg-[#47FB6E66] z-50"></div>
        <img
          src={LoginBackground}
          alt="Green landscape"
          className="absolute inset-0 w-full h-full object-cover "
        />
      </div>

      <div className="md:absolute z-100 h-screen right-0 top-0 bottom-0 flex flex-col w-full md:w-1/2 lg:w-1/3 xl:w-1/3 items-center justify-center bg-background p-8 transition-all duration-200">
        <div className="absolute top-5 right-5">
          <MSelectLanguage />
        </div>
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
          <ALogoCompany size="lg" className="md:h-[65px] md:w-[158px]" />
        </div>
      </div>
    </div>
  );
}
