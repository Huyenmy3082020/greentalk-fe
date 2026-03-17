"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { BorderSettingSection } from "./action/o-graphic-screen-popup-border-setting";
import { TextContentSettingSection } from "./action/o-graphic-screen-popup-text-content-setting";
import { preventInvalidNumberInput } from "./helper/o-graphic-screen-popup-graph-helper";
import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createScrollSchema, type ScrollFormData } from "./schema/o-graphic-scroll.schema";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useSaveGraphicObjectMutation } from "@/services/hooks/use-graphic";
import { GraphicItemType, GraphicPopupType, LabelClassName, type GraphicObject } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  type?: GraphicPopupType;
  obj?: GraphicObject;
}

export function ScrollTextModal({ open, onClose, graphicId, type, obj }: Props) {
  const { t } = useTranslation("graphic");

  const { saveGraphicObject } = useSaveGraphicObjectMutation();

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

  const schema = createScrollSchema(t, size);
  const form = useForm<ScrollFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: "",
      height: "16",
      width: "500",
    },
    mode: "onChange",
  });
  React.useEffect(() => {
    if (!open || (!obj && type !== GraphicPopupType.EDIT)) return;

    form.reset({
      text: obj?.textValue ?? "",
      width: obj?.width?.toString() ?? "300",
      height: obj?.height?.toString() ?? "16",
    });

    setTextSize(obj?.fontSize?.toString() ?? "16");
    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);

    setBold(obj?.valueType === 1 || obj?.valueType === 3);
    setItalic(obj?.valueType === 2 || obj?.valueType === 3);

    setFill(obj?.backgroundEnable === "1");
    setBackgroundColor(obj?.backgroundColor ?? COLOR_OPTIONS[3].value);

    setBorder(obj?.borderEnable === "1");
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");

    setSize(obj?.autoSizeEnable !== "1");
  }, [open, obj]);
  const handleSubmit = form.handleSubmit(async (formData) => {
    await saveGraphicObject({
      graphicId,
      graphicItemId: GraphicItemType.SCROLL_TEXT,
      textValue: formData.text,
      graphicObjectId: obj?.graphicObjectId,

      fontSize: Number(textSize),
      fontColor: textColor,

      valueType: (bold ? 1 : 0) + (italic ? 2 : 0),

      backgroundEnable: fill,
      backgroundColor: backgroundColor,

      borderEnable: border,
      borderColor: borderColor,
      borderType: Number(borderType),

      autoSizeEnable: !size,

      width: Number(formData.width),
      height: Number(formData.height),
    });

    onClose();
  });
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
        <TextContentSettingSection
          control={form.control}
          textName="text"
          textLabel={t("text.label.text")}
          textPlaceholder={t("text.label.text")}
          textSize={textSize}
          setTextSize={setTextSize}
          textSizeLabel={t("text.label.textSize")}
          textSizePlaceholder={t("text.label.textSize")}
          textSizeOptions={TEXT_SIZE_OPTIONS}
        />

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
              label: LabelClassName.label,
            }}
          />
        </AExpandableSetting>

        {/* border */}
        <BorderSettingSection
          border={border}
          setBorder={setBorder}
          borderColor={borderColor}
          setBorderColor={setBorderColor}
          borderType={borderType}
          setBorderType={setBorderType}
          typeLabel={t("text.label.borderType")}
          colorLabel={t("text.label.borderColor")}
        />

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
                  inputMode="numeric"
                  type="number"
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                  onKeyDown={preventInvalidNumberInput}
                  classNames={LabelClassName}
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
                  inputMode="numeric"
                  type="number"
                  value={field.value}
                  onKeyDown={preventInvalidNumberInput}
                  aria-invalid={fieldState.invalid}
                  onChange={(e) => field.onChange(e.target.value)}
                  classNames={{
                    label: LabelClassName.label,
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
