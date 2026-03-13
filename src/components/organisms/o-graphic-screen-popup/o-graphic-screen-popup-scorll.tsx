"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createScorllSchema, type TextScorllFormData } from "./schema/o-graphic-scroll.schema";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useSaveGraphicObjectMutation } from "@/services/hooks/use-graphic";
import { GraphicItemType } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
}

export function ScrollTextModal({ open, onClose, graphicId }: Props) {
  const { t } = useTranslation("graphic");

  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const schema = createScorllSchema(t);

  const form = useForm<TextScorllFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: "",
      height: "16",
      width: "500",
    },
    mode: "onChange",
  });

  const handleSubmit = form.handleSubmit(async (formData) => {
    await saveGraphicObject({
      graphicId,
      graphicItemId: GraphicItemType.SCROLL_TEXT,
      textValue: formData.text,

      fontSize: Number(textSize),
      fontColor: textColor,

      valueType: (bold ? 1 : 0) + (italic ? 2 : 0),

      backgroundEnable: fill,
      backgroundColor: backgroundColor,

      borderEnable: border,
      borderColor: borderColor,
      borderType: Number(borderType),

      autoSizeEnable: size,

      width: Number(formData.width),
      height: Number(formData.height),
    });

    onClose();
  });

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
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);

  const [fill, setFill] = useState(false);
  const [border, setBorder] = useState(false);
  const [size, setSize] = useState(false);

  const [textSize, setTextSize] = useState("16");
  const [textColor, setTextColor] = useState(COLOR_OPTIONS[3].value);

  const [backgroundColor, setBackgroundColor] = useState(COLOR_OPTIONS[3].value);

  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState("1");

  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("scrollText.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("background.button.cancel")}
          </AButton>

          <AButton onClick={handleSubmit}>{t("background.button.save")}</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* text */}
        <div className="grid grid-cols-[1fr_140px] gap-6 item-start min-h-[72px]">
          <Controller
            name="text"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  label={t("text.label.text")}
                  placeholder={t("text.label.text")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />

          <div className="flex items-start gap-2">
            <ASelect
              value={textSize}
              onChange={setTextSize}
              label={t("text.label.textSize")}
              options={TEXT_SIZE_OPTIONS}
            />
            <span className="text-sm self-center">px</span>
          </div>
        </div>

        {/* text options */}
        <div className="grid grid-cols-[auto_1px_auto] items-center">
          <div className="flex flex-col gap-1 pr-4">
            <ASelect
              label={t("text.label.textColor")}
              value={textColor}
              onChange={setTextColor}
              options={COLOR_OPTIONS}
            />
          </div>

          <div className="w-px bg-gray-300 self-stretch" />

          <div className="flex flex-col gap-1 pl-4">
            <span className="text-sm font-bold">{t("text.label.textType")}</span>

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
        </div>

        {/* background */}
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
            classNames={{
              label: "bg-slate-50",
            }}
          />
        </AExpandableSetting>

        {/* border */}
        <AExpandableSetting
          title={t("text.label.border")}
          checked={border}
          onCheckedChange={setBorder}
        >
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <ASelect
              label={t("text.label.borderColor")}
              value={borderColor}
              onChange={setBorderColor}
              options={COLOR_OPTIONS}
              classNames={{
                label: "bg-slate-50",
              }}
            />

            <div className="w-px bg-gray-300 self-stretch" />

            <ASelect
              label={t("text.label.borderType")}
              value={borderType}
              onChange={setBorderType}
              options={[
                { label: t("text.label.borderTypes.solid"), value: "1" },
                { label: t("text.label.borderTypes.dashed"), value: "2" },
              ]}
              classNames={{
                label: "bg-[#F8FAFC]",
              }}
            />
          </div>
        </AExpandableSetting>

        {/* scroll width */}
        <div className="flex items-center gap-2">
          <Controller
            name="width"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  label={t("scrollText.width")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
          <span className="text-sm">px</span>
        </div>

        {/* height */}
        <AExpandableSetting
          title={t("text.label.sizeSpecification")}
          checked={size}
          onCheckedChange={setSize}
        >
          <Controller
            name="height"
            control={form.control}
            render={({ field, fieldState }) => (
              <AField data-invalid={fieldState.invalid}>
                <AInput
                  label={t("text.label.height")}
                  value={field.value}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                  classNames={{
                    label: "bg-[#F8FAFC]",
                  }}
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </AExpandableSetting>
      </div>
    </AGenericModal>
  );
}
