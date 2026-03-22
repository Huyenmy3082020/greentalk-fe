"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { OFormActionButtons } from "./action/o-graphic-screen-form-action-button";
import { BorderSettingSection } from "./action/o-graphic-screen-popup-border-setting";
import { TextContentSettingSection } from "./action/o-graphic-screen-popup-text-content-setting";
import { getDefaultHeightByFontSize } from "./helper/o-graphic-screen-popup-graph-helper";
import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createScrollSchema, type ScrollFormData } from "./schema/o-graphic-scroll.schema";

import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import { useSaveGraphicObjectMutation } from "@/services/hooks/use-graphic";
import {
  AUTO_SIZE_ENABLE,
  BACKGROUND_ENABLE,
  BORDER_ENABLE,
  GraphicItemType,
  GraphicPopupType,
  LabelClassName,
  type GraphicObject,
} from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  type?: GraphicPopupType;
  obj?: GraphicObject;
  t: TFunction;
}
const DEFAULT_VALUE = {
  width: "500",
  height: "16",
  size: "16",
  borderType: "1",
};
export function ScrollTextModal({ open, onClose, graphicId, type, obj, t }: Props) {
  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);

  const [fill, setFill] = useState(false);
  const [border, setBorder] = useState(false);
  const [size, setSize] = useState(false);

  const [textSize, setTextSize] = useState(DEFAULT_VALUE.size);
  const [textColor, setTextColor] = useState(COLOR_OPTIONS[3].value);

  const [backgroundColor, setBackgroundColor] = useState(COLOR_OPTIONS[3].value);

  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState(DEFAULT_VALUE.borderType);

  const schema = createScrollSchema(t, size);
  const form = useForm<ScrollFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: "",
      height: DEFAULT_VALUE.height,
      width: DEFAULT_VALUE.width,
    },
    mode: "onChange",
  });
  React.useEffect(() => {
    if (!open || (!obj && type !== GraphicPopupType.EDIT)) return;

    form.reset({
      text: obj?.textValue ?? "",
      width: obj?.width?.toString() ?? DEFAULT_VALUE.width,
      height: obj?.height?.toString() ?? DEFAULT_VALUE.height,
    });

    setTextSize(obj?.fontSize?.toString() ?? DEFAULT_VALUE.size);
    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);

    setBold(obj?.valueType === 1 || obj?.valueType === 3);
    setItalic(obj?.valueType === 2 || obj?.valueType === 3);

    setFill(obj?.backgroundEnable === BACKGROUND_ENABLE.ENABLE);
    setBackgroundColor(obj?.backgroundColor ?? COLOR_OPTIONS[3].value);

    setBorder(obj?.borderEnable === BORDER_ENABLE.ENABLE);
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");

    setSize(obj?.autoSizeEnable !== AUTO_SIZE_ENABLE.ENABLE);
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

  const handleToggleSize = (checked: boolean) => {
    setSize(checked);

    if (checked) {
      form.setValue("width", DEFAULT_VALUE.width, {
        shouldDirty: true,
        shouldValidate: true,
      });

      form.setValue("height", getDefaultHeightByFontSize(textSize), {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("scrollText.title")}
      footer={
        <>
          <OFormActionButtons onSubmit={handleSubmit} onCancel={onClose} />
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
          onCheckedChange={handleToggleSize}
        >
          <div className="flex items-center gap-2">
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
                      label: LabelClassName.label,
                    }}
                  />

                  {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
                </AField>
              )}
            />
            <span className="text-sm self-center">px</span>
          </div>
        </AExpandableSetting>
      </div>
    </AGenericModal>
  );
}
