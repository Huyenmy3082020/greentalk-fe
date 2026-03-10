"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ScrollTextModal({ open, onClose }: Props) {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [fill, setFill] = useState(true);
  const [border, setBorder] = useState(true);
  const [size, setSize] = useState(true);

  const { t } = useTranslation("graphic");
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("scrollText.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("button.cancel")}
          </AButton>
          <AButton>{t("button.save")}</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* text */}
        <div className="grid grid-cols-[1fr_140px] gap-6">
          <AInput defaultValue="New Scroll Text" label={t("scrollText.label.text")} />

          <div className="flex items-end gap-2">
            <ASelect
              defaultValue="16"
              label={t("scrollText.label.textSize")}
              options={[
                { label: "12", value: "12" },
                { label: "14", value: "14" },
                { label: "16", value: "16" },
                { label: "18", value: "18" },
              ]}
            />
            <span className="text-sm pb-1">px</span>
          </div>
        </div>

        {/* text options */}
        <div className="grid grid-cols-[auto_1px_auto] items-center gap-6">
          {/* text color */}
          <div className="flex flex-col gap-1">
            <ASelect
              className="w-40"
              label={t("scrollText.label.textColor")}
              defaultValue="#000000"
              options={[
                { label: "#000000", value: "#000000" },
                { label: "#333333", value: "#333333" },
              ]}
            />
          </div>

          <div className="h-10 w-px bg-gray-300" />

          {/* font type */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-500">{t("scrollText.label.textType")}</span>

            <div className="flex items-center gap-6 pt-2">
              <ACheckbox
                checked={bold}
                onCheckedChange={() => setBold(!bold)}
                label={t("scrollText.label.bold")}
              />

              <ACheckbox
                checked={italic}
                onCheckedChange={() => setItalic(!italic)}
                label={t("scrollText.label.italic")}
              />
            </div>
          </div>
        </div>

        {/* 背景塗りつぶし */}
        <AExpandableSetting
          title={t("scrollText.label.backgroundFill")}
          checked={fill}
          onCheckedChange={setFill}
        >
          <ASelect
            label={t("scrollText.label.backgroundColor")}
            defaultValue="#0000FF"
            options={[
              { label: "#0000FF", value: "#0000FF" },
              { label: "#FF0000", value: "#FF0000" },
              { label: "#00FF00", value: "#00FF00" },
            ]}
          />
        </AExpandableSetting>

        {/* ボーダー */}
        <AExpandableSetting
          title={t("scrollText.label.border")}
          checked={border}
          onCheckedChange={setBorder}
        >
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <ASelect
              label={t("scrollText.label.borderColor")}
              defaultValue="#808080"
              options={[
                { label: "#808080", value: "#808080" },
                { label: "#000000", value: "#000000" },
              ]}
            />

            <div className="h-8 w-px bg-gray-300" />

            <ASelect
              label={t("scrollText.label.borderType")}
              defaultValue="solid"
              options={[
                { label: t("scrollText.label.borderTypeSolid"), value: "solid" },
                { label: t("scrollText.label.borderTypeDashed"), value: "dashed" },
              ]}
            />
          </div>
        </AExpandableSetting>

        {/* scroll width */}
        <div className="flex items-end gap-2">
          <AInput label={t("scrollText.label.scrollWidth")} defaultValue="500" />
          <span className="text-sm pb-1">px</span>
        </div>

        {/* サイズ指定 */}
        <AExpandableSetting
          title={t("scrollText.label.sizeSpecification")}
          checked={size}
          onCheckedChange={setSize}
        >
          <div className="flex items-end gap-2">
            <AInput label={t("scrollText.label.height")} defaultValue="300" />
            <span className="text-sm pb-1">px</span>
          </div>
        </AExpandableSetting>
      </div>
    </AGenericModal>
  );
}
