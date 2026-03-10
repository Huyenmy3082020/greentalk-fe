"use client";

import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function TextModal({ open, onClose }: Props) {
  const { t } = useTranslation("graphic");

  const TEXT_SIZE_OPTIONS = [8, 10, 12, 16, 18, 24, 32, 48, 72].map((size) => ({
    label: String(size),
    value: String(size),
  }));

  const colorArray = [
    ["#FFFFFF", "#C0C0C0", "#808080", "#000000"],
    ["#FF0000", "#800000", "#FF00FF", "#800080"],
    ["#00FF00", "#008000", "#FFFF00", "#808000"],
    ["#0000FF", "#000080", "#00FFFF", "#008080"],
  ];

  const COLOR_OPTIONS = colorArray.flat().map((color) => ({
    value: color,
    label: color,
    icon: (
      <span
        className="w-5 h-5 rounded-sm border border-gray-300 inline-block"
        style={{ backgroundColor: color }}
      />
    ),
  }));

  /* -------------------- STATES -------------------- */

  const [text, setText] = useState("");
  const [textSize, setTextSize] = useState("16");
  const [textColor, setTextColor] = useState("#FFFFFF");

  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);

  const [align, setAlign] = useState<"left" | "center" | "right">("left");

  const [fill, setFill] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");

  const [border, setBorder] = useState(false);
  const [borderColor, setBorderColor] = useState("#808080");
  const [borderType, setBorderType] = useState("solid");

  const [size, setSize] = useState(false);
  const [width, setWidth] = useState("300");
  const [height, setHeight] = useState("250");

  const [linkSetting, setLinkSetting] = useState("graph");

  /* -------------------- UI -------------------- */
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setText(value);

    if (value.length > 60) {
      setError("errors.textMaxLength");
      return;
    }

    const invalidRegex = /[^a-zA-Z0-9\u00C0-\u024F\u3040-\u30FF\u4E00-\u9FFF\s]/;

    if (invalidRegex.test(value)) {
      setError("errors.invalidCharacter");
      return;
    }

    setError(null);
  };
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("text.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("text.button.cancel")}
          </AButton>
          <AButton>{t("text.button.save")}</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* text */}
        <div className="grid grid-cols-[1fr_140px] gap-6">
          <AField data-invalid={!!error} className="gap-1">
            <AInput
              value={text}
              onChange={handleChange}
              placeholder={t("text.label.text")}
              label={t("text.label.text")}
              aria-invalid={!!error}
            />

            {error && <AFieldError>{error}</AFieldError>}
          </AField>
          <div className="flex items-end gap-2">
            <ASelect
              label={t("text.label.textSize")}
              value={textSize}
              onChange={setTextSize}
              options={TEXT_SIZE_OPTIONS}
            />
            <span className="text-sm pb-1">px</span>
          </div>
        </div>

        {/* text options */}
        <div className="grid grid-cols-[auto_1px_auto_1px_auto] items-center gap-6">
          {/* text color */}
          <div className="flex flex-col gap-1">
            <ASelect
              className="w-40"
              label={t("text.label.textColor")}
              value={textColor}
              onChange={setTextColor}
              options={COLOR_OPTIONS}
            />
          </div>

          <div className="h-10 w-px bg-gray-300" />

          {/* font type */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-500">{t("text.label.textType")}</span>

            <div className="flex items-center gap-6 pt-2">
              <ACheckbox
                checked={bold}
                onCheckedChange={() => setBold(!bold)}
                label={t("text.label.bold")}
              />

              <ACheckbox
                checked={italic}
                onCheckedChange={() => setItalic(!italic)}
                label={t("text.label.italic")}
              />
            </div>
          </div>

          <div className="h-10 w-px bg-gray-300" />

          {/* text align */}
          <div className="flex flex-col gap-1">
            <span className="text-sm text-gray-500">{t("text.label.textPosition")}</span>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setAlign("left")}
                className={`p-2 rounded-md ${
                  align === "left" ? "bg-gray-200" : "hover:bg-gray-100"
                }`}
              >
                <AlignLeft size={18} />
              </button>

              <button
                onClick={() => setAlign("center")}
                className={`p-2 rounded-md ${
                  align === "center" ? "bg-gray-200" : "hover:bg-gray-100"
                }`}
              >
                <AlignCenter size={18} />
              </button>

              <button
                onClick={() => setAlign("right")}
                className={`p-2 rounded-md ${
                  align === "right" ? "bg-gray-200" : "hover:bg-gray-100"
                }`}
              >
                <AlignRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* background fill */}
        <AExpandableSetting
          title={t("text.label.backgroundFill")}
          checked={fill}
          onCheckedChange={setFill}
        >
          <ASelect
            label={t("text.label.backgroundColor")}
            value={backgroundColor}
            onChange={setBackgroundColor}
            options={COLOR_OPTIONS}
          />
        </AExpandableSetting>

        {/* border */}
        <AExpandableSetting
          title={t("text.label.border")}
          checked={border}
          onCheckedChange={setBorder}
        >
          <div className="flex items-start gap-8">
            <div className="flex flex-col gap-1 w-full">
              <ASelect
                label={t("text.label.borderColor")}
                value={borderColor}
                onChange={setBorderColor}
                options={COLOR_OPTIONS}
              />
            </div>

            <div className="self-center h-8 w-px bg-gray-300" />

            <div className="flex flex-col gap-1 w-full">
              <ASelect
                label={t("text.label.borderType")}
                value={borderType}
                onChange={setBorderType}
                options={[
                  { label: "Solid", value: "solid" },
                  { label: "Dashed", value: "dashed" },
                ]}
              />
            </div>
          </div>
        </AExpandableSetting>

        {/* size */}
        <AExpandableSetting
          title={t("text.label.sizeSpecification")}
          checked={size}
          onCheckedChange={setSize}
        >
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <AInput
              label={t("text.label.width")}
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />

            <div className="h-8 w-px bg-gray-300" />

            <AInput
              label={t("text.label.height")}
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>
        </AExpandableSetting>

        {/* link */}
        <ASelect
          label={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={setLinkSetting}
          options={[
            { label: "管理グラフ（リアルタイム）", value: "graph" },
            { label: "管理グラフ（履歴）", value: "history" },
          ]}
        />
      </div>
    </AGenericModal>
  );
}
