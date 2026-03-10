"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { BackgroundImageModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-background";
import { GraphModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-graphic";
import { ImageModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-image";
import { PointModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-point";
import { ScrollTextModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-scorll";
import { TextModal } from "../o-graphic-screen-popup/o-graphic-screen-popup-text";

import { AButton } from "@/components/atoms/a-button";

type Props = {
  graphicId: number;
};

export function OGraphicEditActions({ graphicId }: Props) {
  const { t } = useTranslation("graphic");
  const [modal, setModal] = useState<string | null>(null);

  return (
    <>
      <div className="rounded-xl bg-white p-5 flex flex-col gap-4">
        <AButton className="w-full" onClick={() => setModal("background")}>
          {t("editScreen.backgroundImage")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal("text")}>
          {t("editScreen.text")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal("scrollText")}>
          {t("editScreen.scrollText")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal("graph")}>
          {t("editScreen.graph")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal("image")}>
          {t("editScreen.image")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal("point")}>
          {t("editScreen.point")}
        </AButton>
      </div>

      <BackgroundImageModal
        open={modal === "background"}
        onClose={() => setModal(null)}
        graphicId={graphicId}
      />

      <TextModal open={modal === "text"} onClose={() => setModal(null)} />

      <ScrollTextModal open={modal === "scrollText"} onClose={() => setModal(null)} />

      <GraphModal open={modal === "graph"} onClose={() => setModal(null)} />

      <ImageModal open={modal === "image"} onClose={() => setModal(null)} />

      <PointModal open={modal === "point"} onClose={() => setModal(null)} />
    </>
  );
}
