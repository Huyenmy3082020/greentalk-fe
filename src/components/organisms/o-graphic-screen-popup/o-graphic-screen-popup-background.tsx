"use client";

import { Separator } from "@radix-ui/react-separator";
import { Upload } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { useSaveGraphicObjectMutation } from "@/services/hooks/use-graphic";
import { GraphicPopupType, type GraphicObject } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
  obj?: GraphicObject;
  type?: GraphicPopupType;
}
type FormValues = {
  file: File;
  fileName?: string;
  aspectRatio: "1" | "2";
};

export function BackgroundImageModal({ open, onClose, graphicId, obj, type }: Props) {
  const { t } = useTranslation("graphic");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    defaultValues: {
      aspectRatio: "1",
    },
  });
  const { saveGraphicObject } = useSaveGraphicObjectMutation();
  const { reset } = form;
  useEffect(() => {
    if (type === GraphicPopupType.EDIT && obj) {
      reset({
        fileName: obj?.imagePath,
        aspectRatio: (obj.aspectRatio ?? "1") as "1" | "2",
      });
    }
  }, [type, obj, reset]);
  const handleSubmit = form.handleSubmit(async (data) => {
    await saveGraphicObject({
      graphicId,
      graphicItemId: 1,
      graphicObjectId: obj?.graphicObjectId,
      aspectRatio: data.aspectRatio,
      file: data.file,
    });
    onClose();
  });

  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title={t("background.title")}
      footer={
        <>
          <AButton variant="outline" className="w-39" onClick={onClose}>
            {t("background.button.cancel")}
          </AButton>
          <AButton onClick={handleSubmit} className="w-39">
            {t("background.button.save")}
          </AButton>
        </>
      }
    >
      <form className="flex flex-col gap-4">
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
                  const file = e.target.files?.[0];
                  field.onChange(file);
                  form.setValue("fileName", file?.name ?? "");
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
                  {type === GraphicPopupType.EDIT
                    ? field.value?.name || t("background.text.notSelected")
                    : field.value?.name || t("background.text.notSelected")}
                </p>
              </div>
            </>
          )}
        />

        <Separator className="h-px w-full bg-gray-200" />

        {/* radio */}
        <Controller
          name="aspectRatio"
          control={form.control}
          render={({ field }) => (
            <ARadio value={field.value} onValueChange={field.onChange}>
              <ARadioItem value="1">{t("background.radio.keep")}</ARadioItem>

              <ARadioItem value="2">{t("background.radio.stretch")}</ARadioItem>
            </ARadio>
          )}
        />
      </form>
    </AGenericModal>
  );
}
