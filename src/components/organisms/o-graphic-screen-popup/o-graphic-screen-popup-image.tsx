"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "@radix-ui/react-separator";
import { Upload } from "lucide-react";
import React, { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { AGenericModal } from "./o-graphic-screen-popup-render";
import { createImageSchema } from "./schema/o-graphic-image-schema";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";
import {
  useGraphicLinkMasterQuery,
  useSaveGraphicObjectMutation,
} from "@/services/hooks/use-graphic";
import { GraphicItemType } from "@/types";
interface Props {
  open: boolean;
  onClose: () => void;
  graphicId: number;
}

type FormValues = {
  file: File;
  width: string;
  height: string;
};

export function ImageModal({ open, onClose, graphicId }: Props) {
  const { t } = useTranslation("graphic");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const schema = createImageSchema(t);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      file: undefined,
      width: "500",
      height: "500",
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
    if (!data.file) return;

    await saveGraphicObject({
      graphicId,
      graphicItemId: GraphicItemType.IMAGE,
      file: data.file,
      width: Number(data.width),
      height: Number(data.height),
      linkId: linkSetting ? Number(linkSetting) : undefined,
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
          <AButton variant="outline" className="min-w-[154px] h-10" onClick={onClose}>
            {t("background.button.cancel")}
          </AButton>

          <AButton className="min-w-[154px] h-10" onClick={handleSubmit}>
            {t("background.button.save")}
          </AButton>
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
                  {field.value ? field.value.name : t("background.text.notSelected")}
                </p>
              </div>
            </>
          )}
        />

        <Separator className="h-px w-full bg-gray-200" />

        {/* width height */}
        <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-start">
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
                />

                {fieldState.invalid && <AFieldError errors={[fieldState.error]} />}
              </AField>
            )}
          />
        </div>
        <ASelect
          className="w-full"
          label={t("text.label.linkSetting")}
          placeholder={t("text.label.linkSetting")}
          value={linkSetting}
          onChange={(v) => setLinkSetting(v || null)}
          options={linkMaster}
        />
      </form>
    </AGenericModal>
  );
}
