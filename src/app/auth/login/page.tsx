import * as React from "react";
import { useTranslation } from "react-i18next";

import LoginBackground from "@/assets/images/login-bg.jpg";
import { ALogo } from "@/components/atoms/a-logo/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { Content1 } from "@/components/atoms/a-typography";
import { MSelectLanguage } from "@/components/molecules/m-select-language";
import { OLoginForm } from "@/components/organisms/o-login/o-login-form";
import { resetRedirectState } from "@/lib/http-handler";

const LOGIN_FORM_MAX_WIDTH = "30rem";
const LOGIN_FORM_WRAPPER_WIDTH = "38rem";

export default function LoginPage() {
  const { t } = useTranslation("auth");

  React.useEffect(() => {
    // Reset redirect guard when entering the login page to ensure
    // any subsequent login requests are not blocked.
    resetRedirectState();
  }, []);

  return (
    <div
      className="flex min-h-screen relative"
      style={
        {
          "--login-form-max-width": LOGIN_FORM_MAX_WIDTH,
          "--login-form-wrapper-width": LOGIN_FORM_WRAPPER_WIDTH,
        } as React.CSSProperties
      }
    >
      <div className="hidden md:flex md:w-full xl:w-[calc(100vw-var(--login-form-wrapper-width))] relative transition-all duration-200">
        <div className="absolute inset-0 h-full bg-[#47FB6E66] z-10" />
        <img
          src={LoginBackground}
          alt="Green landscape"
          className="absolute inset-0 w-full h-full object-cover "
        />
      </div>

      <div className="md:absolute z-20 h-screen right-0 top-0 bottom-0 flex flex-col w-full md:w-1/2 xl:w-(--login-form-wrapper-width) items-center justify-center bg-background p-8 transition-all duration-200">
        <div className="absolute top-5 right-5">
          <MSelectLanguage />
        </div>
        <div className="w-full mt-auto max-w-(--login-form-max-width)">
          {/* Logo */}
          <ALogo />
          {/* Subtitle */}
          <Content1 className="text-sm md:text-base mb-4 mt-[22px] text-slate-400">
            {t("title")}
          </Content1>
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
