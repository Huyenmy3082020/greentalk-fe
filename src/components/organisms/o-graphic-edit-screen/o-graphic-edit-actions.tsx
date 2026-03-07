"use client";

import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";

export function OGraphicEditActions() {
  const { t } = useTranslation("graphic");

  return (
    <div className="rounded-xl bg-white p-5 flex flex-col gap-4">
      <AButton type="button" className="w-full">
        {t("editScreen.backgroundImage")}
      </AButton>

      <AButton type="button" className="w-full">
        {t("editScreen.text")}
      </AButton>

      <AButton type="button" className="w-full">
        {t("editScreen.scrollText")}
      </AButton>

      <AButton type="button" className="w-full">
        {t("editScreen.graph")}
      </AButton>

      <AButton type="button" className="w-full">
        {t("editScreen.image")}
      </AButton>

      <AButton type="button" className="w-full">
        {t("editScreen.point")}
      </AButton>
    </div>
  );
}
