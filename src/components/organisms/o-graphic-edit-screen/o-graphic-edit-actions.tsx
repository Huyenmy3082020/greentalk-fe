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
import { GRAPHIC_MODAL_TYPE, type GraphicModalType } from "@/types";

type Props = {
  graphicId: number;
};

export function OGraphicEditActions({ graphicId }: Props) {
  const { t } = useTranslation("graphic");
  const [modal, setModal] = useState<GraphicModalType | null>(null);

  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl bg-white p-5">
        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.BACKGROUND)}>
          {t("editScreen.backgroundImage")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.TEXT)}>
          {t("editScreen.text")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.SCROLL_TEXT)}>
          {t("editScreen.scrollText")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.GRAPH)}>
          {t("editScreen.graph")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.IMAGE)}>
          {t("editScreen.image")}
        </AButton>

        <AButton className="w-full" onClick={() => setModal(GRAPHIC_MODAL_TYPE.POINT)}>
          {t("editScreen.point")}
        </AButton>
      </div>

      {modal === GRAPHIC_MODAL_TYPE.BACKGROUND && (
        <BackgroundImageModal open onClose={() => setModal(null)} graphicId={graphicId} t={t} />
      )}

      {modal === GRAPHIC_MODAL_TYPE.TEXT && (
        <TextModal
          key={GRAPHIC_MODAL_TYPE.TEXT}
          open
          graphicId={graphicId}
          onClose={() => setModal(null)}
          t={t}
        />
      )}

      {modal === GRAPHIC_MODAL_TYPE.SCROLL_TEXT && (
        <ScrollTextModal open onClose={() => setModal(null)} graphicId={graphicId} t={t} />
      )}

      {modal === GRAPHIC_MODAL_TYPE.GRAPH && (
        <GraphModal open onClose={() => setModal(null)} graphicId={graphicId} />
      )}

      {modal === GRAPHIC_MODAL_TYPE.IMAGE && (
        <ImageModal open onClose={() => setModal(null)} graphicId={graphicId} t={t} />
      )}

      {modal === GRAPHIC_MODAL_TYPE.POINT && (
        <PointModal open onClose={() => setModal(null)} graphicId={graphicId} t={t} />
      )}
    </>
  );
}
