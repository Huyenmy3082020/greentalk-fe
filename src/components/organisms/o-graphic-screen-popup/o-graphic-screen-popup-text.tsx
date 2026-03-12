"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createTextSchema, type TextFormData } from "./schema/o-graphic-text-schema";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { GraphicItemType, type GraphicObject, type GraphicPopupType } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  type?: GraphicPopupType;
  obj?: GraphicObject;
}

export function TextModal({ open, onClose, graphicId, type, obj }: Props) {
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
  const { data } = useGraphicLinkMasterQuery({ graphicId }, open);
  const linkMaster: AMultiSelectOption[] = React.useMemo(() => {
    return (
      data?.map((item) => {
        if (item.menuItemId === null) {
          return {
            value: item.linkId.toString(),
            label: item.graphicName,
          };
        }

        return {
          value: item.linkId.toString(),
          label: item.menuItemName,
        };
      }) ?? []
    );
  }, [data]);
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

  const [textSize, setTextSize] = useState("16");
  const [textColor, setTextColor] = useState(COLOR_OPTIONS[3].value);

  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);

  const [align, setAlign] = useState<"left" | "center" | "right">("left");

  const [fill, setFill] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState(COLOR_OPTIONS[3].value);

  const [border, setBorder] = useState(false);
  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState("1");

  const [size, setSize] = useState(false);
  const [linkSetting, setLinkSetting] = useState<string | null>(null);

  /* -------------------- UI -------------------- */

  const schema = createTextSchema(t);

  const form = useForm<TextFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      width: "300",
      height: "16",
    },
    mode: "onChange",
  });

  React.useEffect(() => {
    if (!open || (!obj && type !== "edit")) return;

    form.reset({
      text: obj?.textValue ?? "",
      width: obj?.width?.toString() ?? "300",
      height: obj?.height?.toString() ?? "16",
    });

    setTextSize(obj?.fontSize?.toString() ?? "16");
    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);

    setBold(obj?.valueType === 1 || obj?.valueType === 3);
    setItalic(obj?.valueType === 2 || obj?.valueType === 3);

    if (obj?.valuePosition === 1) setAlign("center");
    else if (obj?.valuePosition === 2) setAlign("right");
    else setAlign("left");

    setFill(obj?.backgroundEnable === "1");
    setBackgroundColor(obj?.backgroundColor ?? COLOR_OPTIONS[3].value);

    setBorder(obj?.borderEnable === "1");
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");

    setSize(obj?.autoSizeEnable !== "1");
    setLinkSetting(obj?.linkId ? String(obj?.linkId) : null);
  }, [open, obj]);
  /* -------------------- UI -------------------- */

  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const handleSubmit = form.handleSubmit(async (formData) => {
    await saveGraphicObject({
      graphicId: graphicId,
      graphicItemId: GraphicItemType.STATIC_TEXT,
      textValue: formData.text,
      fontSize: Number(textSize),
      fontColor: textColor,
      valueType: (bold ? 1 : 0) + (italic ? 2 : 0),
      valuePosition: align === "left" ? 0 : align === "center" ? 1 : 2,
      backgroundEnable: fill,
      backgroundColor: backgroundColor,

      borderEnable: border,
      borderColor: borderColor,
      borderType: Number(borderType),
      autoSizeEnable: !size,
      width: Number(formData.width),
      height: Number(formData.height),
      linkId: linkSetting ? Number(linkSetting) : undefined,
    });

    onClose();
  });
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("text.title")}
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            {t("background.button.cancel")}
          </AButton>
          <AButton onClick={handleSubmit}>{t("background.button.save")} </AButton>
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
        <div className="grid grid-cols-[auto_1px_auto_1px_auto] items-center gap-6">
          {/* text color */}
          <div className="flex flex-col gap-1">
            <ASelect
              label={t("text.label.textColor")}
              value={textColor}
              onChange={setTextColor}
              options={COLOR_OPTIONS}
            />
          </div>

          <div className="w-px bg-gray-300 self-stretch" />

          {/* font type */}
          <div className="flex flex-col gap-1">
            <Subtitle1>{t("text.label.textType")}</Subtitle1>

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
                defaultChecked
              />
            </div>
          </div>

          <div className="w-px bg-gray-300 self-stretch" />
          {/* text align */}
          <div className="flex flex-col gap-1">
            <Subtitle1>{t("text.label.textPosition")}</Subtitle1>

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
            className="bg-transparent"
            classNames={{
              label: "bg-[#F8FAFC]",
            }}
          />
        </AExpandableSetting>

        {/* border */}
        <AExpandableSetting
          title={t("text.label.border")}
          checked={border}
          onCheckedChange={setBorder}
        >
          <div className="flex items-end gap-8 ">
            <div className="flex flex-col  w-full ">
              <ASelect
                label={t("text.label.borderColor")}
                value={borderColor}
                onChange={setBorderColor}
                options={COLOR_OPTIONS}
                classNames={{
                  label: "bg-[#F8FAFC]",
                }}
              />
            </div>

            <div className="w-px bg-gray-300 self-stretch" />

            <div className="flex flex-col  w-full ">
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
          </div>
        </AExpandableSetting>

        {/* size */}
        <AExpandableSetting
          title={t("text.label.sizeSpecification")}
          checked={size}
          onCheckedChange={setSize}
        >
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-start min-h-[px]">
            <Controller
              name="width"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <AInput
                    label={t("text.label.width")}
                    type="number"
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
            <div className="w-px bg-gray-300 self-stretch" />
            <Controller
              name="height"
              control={form.control}
              render={({ field, fieldState }) => (
                <AField data-invalid={fieldState.invalid}>
                  <AInput
                    label={t("text.label.height")}
                    type="number"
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
          </div>
        </AExpandableSetting>

        {/* link */}
        <ASelect
          className="w-full"
          label={t("text.label.linkSetting")}
          placeholder={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={(v) => setLinkSetting(v || null)}
          options={linkMaster}
        />
      </div>
    </AGenericModal>
  );
}
