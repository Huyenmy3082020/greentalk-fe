"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "@radix-ui/react-separator";
import { Upload } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { OFormActionButtons } from "./action/o-graphic-screen-form-action-button";
import { SizeSettingSection } from "./action/o-graphic-screen-popup-size-setting";
import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createImageSchema } from "./schema/o-graphic-image-schema";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";
import type { TFunction } from "i18next";

import { ASelect } from "@/components/atoms/a-select";
import {
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { GraphicItemType, GraphicPopupType, type GraphicObject } from "@/types";
interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  obj?: GraphicObject;
  type?: GraphicPopupType;
  t: TFunction;
}

type FormValues = {
  file?: File;
  width: string;
  fileName?: string;
  height: string;
};

const DEFAULT_VALUE = {
  width: "300",
  height: "300",
};

export function ImageModal({ open, onClose, graphicId, type, obj, t }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const schema = createImageSchema(t);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      file: undefined,
      width: DEFAULT_VALUE.width,
      height: DEFAULT_VALUE.height,
    },
    mode: "onChange",
  });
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
  const [linkSetting, setLinkSetting] = useState<string | null>(null);

  const { saveGraphicObject } = useSaveGraphicObjectMutation();

  const handleSubmit = form.handleSubmit(async (data) => {
    await saveGraphicObject({
      graphicId,
      graphicItemId: GraphicItemType.IMAGE,
      graphicObjectId: obj?.graphicObjectId,
      file: data?.file,
      width: Number(data.width),
      height: Number(data.height),
      linkId: linkSetting ? Number(linkSetting) : undefined,
    });

    onClose();
  });

  const { reset } = form;

  useEffect(() => {
    if (type === GraphicPopupType.EDIT && obj) {
      form.reset({
        fileName: obj?.imagePath,
        width: String(obj.width),
        height: String(obj.height),
      });
    }
    setLinkSetting(obj?.linkId ? String(obj?.linkId) : null);
  }, [type, obj, reset]);

  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("image.title")}
      footer={
        <>
          <OFormActionButtons onCancel={onClose} onSubmit={handleSubmit} />
        </>
      }
    >
      <form className="flex flex-col gap-6">
        {/* upload */}
        <Controller
          name="file"
          control={form.control}
          render={({ field }) => (
            <>
              <input
                type="file"
                ref={fileInputRef}
                hidden
                accept="image/gif,image/jpeg,image/png"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  field.onChange(file);
                }}
              />

              <div
                className="flex flex-col items-center justify-center rounded-lg bg-gray-100 p-8 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="bg-yellow-400 p-2 rounded">
                  <Upload size={18} className="text-white" />
                </div>

                <p className="text-green-600 mt-2">{t("background.button.upload")}</p>

                <p className="text-sm text-gray-500">
                  {field.value?.name || form.watch("fileName") || t("background.text.notSelected")}
                </p>
              </div>
            </>
          )}
        />

        <Separator className="h-px w-full bg-gray-200" />

        {/* width height */}

        <SizeSettingSection
          control={form.control}
          widthName="width"
          heightName="height"
          widthLabel={t("image.label.width")}
          heightLabel={t("image.label.height")}
          showExpandable={false}
        />

        <ASelect
          className="w-full"
          label={t("text.label.linkSetting")}
          placeholder={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={(v) => setLinkSetting(v || null)}
          options={linkMaster}
          clearable
        />
      </form>
    </AGenericModal>
  );
}
