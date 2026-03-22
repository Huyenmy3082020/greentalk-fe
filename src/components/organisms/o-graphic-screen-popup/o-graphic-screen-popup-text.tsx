"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

import { OFormActionButtons } from "./action/o-graphic-screen-form-action-button";
import { BorderSettingSection } from "./action/o-graphic-screen-popup-border-setting";
import { SizeSettingSection } from "./action/o-graphic-screen-popup-size-setting";
import { TextContentSettingSection } from "./action/o-graphic-screen-popup-text-content-setting";
import { getDefaultHeightByFontSize } from "./helper/o-graphic-screen-popup-graph-helper";
import { COLOR_OPTIONS, TEXT_SIZE_OPTIONS } from "./o-graphic-screen-popup-color";
import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createTextSchema, type TextFormData } from "./schema/o-graphic-text-schema";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";
import {
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import {
  ALIGN_TYPE,
  AUTO_SIZE_ENABLE,
  BACKGROUND_ENABLE,
  BORDER_ENABLE,
  GraphicItemType,
  GraphicPopupType,
  LabelClassName,
  type AlignType,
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
  width: "300",
  height: "16",
  size: "16",
};

export function TextModal({ open, onClose, graphicId, type, obj, t }: Props) {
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

  const [textSize, setTextSize] = useState(DEFAULT_VALUE.size);
  const [textColor, setTextColor] = useState(COLOR_OPTIONS[3].value);

  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);

  const [align, setAlign] = useState<AlignType>(ALIGN_TYPE.LEFT);

  const [fill, setFill] = useState(false);
  const [backgroundColor, setBackgroundColor] = useState(COLOR_OPTIONS[3].value);

  const [border, setBorder] = useState(false);
  const [borderColor, setBorderColor] = useState(COLOR_OPTIONS[3].value);
  const [borderType, setBorderType] = useState("1");

  const [size, setSize] = useState(false);
  const [linkSetting, setLinkSetting] = useState<string | null>(null);

  const schema = createTextSchema(t, size);

  const form = useForm<TextFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: "",
      width: DEFAULT_VALUE.width,
      height: DEFAULT_VALUE.height,
    },
    mode: "onChange",
  });

  React.useEffect(() => {
    if (!open || (!obj && type !== GraphicPopupType.EDIT)) return;

    form.reset({
      text: obj?.textValue ?? "",
      width: obj?.width?.toString(),
      height: obj?.height?.toString(),
    });

    setTextSize(obj?.fontSize?.toString() ?? "16");
    setTextColor(obj?.fontColor ?? COLOR_OPTIONS[3].value);

    setBold(obj?.valueType === 1 || obj?.valueType === 3);
    setItalic(obj?.valueType === 2 || obj?.valueType === 3);

    if (obj?.valuePosition === 1) setAlign(ALIGN_TYPE.CENTER);
    else if (obj?.valuePosition === 2) setAlign(ALIGN_TYPE.RIGHT);
    else setAlign(ALIGN_TYPE.LEFT);

    setFill(obj?.backgroundEnable === BACKGROUND_ENABLE.ENABLE);
    setBackgroundColor(obj?.backgroundColor ?? COLOR_OPTIONS[3].value);

    setBorder(obj?.borderEnable === BORDER_ENABLE.ENABLE);
    setBorderColor(obj?.borderColor ?? COLOR_OPTIONS[3].value);
    setBorderType(obj?.borderType?.toString() ?? "1");

    setSize(obj?.autoSizeEnable !== AUTO_SIZE_ENABLE.ENABLE);
    setLinkSetting(obj?.linkId ? String(obj?.linkId) : null);
  }, [open, obj]);
  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const handleSubmit = form.handleSubmit(async (formData) => {
    await saveGraphicObject({
      graphicId: graphicId,
      graphicItemId: GraphicItemType.STATIC_TEXT,
      textValue: formData.text?.trim() ? formData.text : null,
      graphicObjectId: obj?.graphicObjectId,
      fontSize: Number(textSize),
      fontColor: textColor,
      valueType: (bold ? 1 : 0) + (italic ? 2 : 0),
      valuePosition: align === ALIGN_TYPE.LEFT ? 0 : align === ALIGN_TYPE.CENTER ? 1 : 2,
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
      title={t("text.title")}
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

        <div className="grid grid-cols-[auto_1px_auto_1px_auto] items-center gap-6">
          <div className="flex flex-col gap-1">
            <ASelect
              label={t("text.label.textColor")}
              placeholder={t("text.label.textColor")}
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
              />
            </div>
          </div>

          <div className="w-px bg-gray-300 self-stretch" />
          <div className="flex flex-col gap-1">
            <Subtitle1>{t("text.label.textPosition")}</Subtitle1>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setAlign("left")}
                className={`p-1 rounded  ${align === "left" ? "bg-gray-200" : "hover:bg-gray-100"}`}
              >
                <AlignLeftIcon size={18} />
              </button>

              <button
                onClick={() => setAlign("center")}
                className={`p-1  rounded ${align === "center" ? "bg-gray-200" : "hover:bg-gray-100"}`}
              >
                <AlignCenterIcon size={18} />
              </button>

              <button
                onClick={() => setAlign("right")}
                className={`p-1 rounded  ${align === "right" ? "bg-gray-200" : "hover:bg-gray-100"}`}
              >
                <AlignRightIcon size={18} />
              </button>
            </div>
          </div>
        </div>

        <AExpandableSetting
          title={t("text.label.backgroundFill")}
          checked={fill}
          onCheckedChange={setFill}
        >
          <ASelect
            label={t("text.label.backgroundColor")}
            placeholder={t("text.label.backgroundColor")}
            value={backgroundColor}
            onChange={setBackgroundColor}
            options={COLOR_OPTIONS}
            classNames={{
              label: LabelClassName.label,
            }}
          />
        </AExpandableSetting>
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

        <SizeSettingSection
          size={size}
          setSize={handleToggleSize}
          control={form.control}
          widthName="width"
          heightName="height"
          widthLabel={t("text.label.width")}
          heightLabel={t("text.label.height")}
        />

        {/* link */}
        <ASelect
          className="w-full"
          label={t("text.label.linkSetting")}
          placeholder={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={(v) => setLinkSetting(v || null)}
          options={linkMaster}
          clearable
        />
      </div>
    </AGenericModal>
  );
}
