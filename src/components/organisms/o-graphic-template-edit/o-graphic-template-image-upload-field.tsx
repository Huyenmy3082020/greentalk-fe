import { X } from "lucide-react";
import { useRef } from "react";
import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { OGraphicTemplateFormRow } from "./o-graphic-template-form-row";

import type {
  ImageKeyTemplateEdit,
  ImageTemplateFieldKeys,
  TemplateFormValues,
  UrlKeyTemplateEdit,
} from "./o-graphic-template-edit-schema";

import uploadEmpty from "@/assets/images/uploadEmpty.png";
import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AFolderUploadIcon } from "@/components/atoms/a-icon";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props<T extends ImageTemplateFieldKeys> {
  name: T;
  label: string;
  imageKey: ImageKeyTemplateEdit<T>;
  urlKey: UrlKeyTemplateEdit<T>;
}

export const OGraphicTemplateImageUploadField = <T extends ImageTemplateFieldKeys>({
  name,
  label,
  imageKey,
  urlKey,
}: Props<T>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation("graphic-template");
  const { setValue, watch, control } = useFormContext<TemplateFormValues>();

  const value = watch(name);
  const {
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  const file = value?.[imageKey] as File | undefined;
  const url = value?.[urlKey] as string;

  const handleOpenFile = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFile = e.target.files?.[0];
    if (!newFile) return;

    setValue(name, {
      ...value,
      [imageKey]: newFile,
    });
  };

  const handleRemove = () => {
    setValue(name, {
      ...value,
      [imageKey]: undefined,
    });

    if (inputRef.current) inputRef.current.value = "";
  };

  const handleChangeStatusImage = () => {
    setValue(name, {
      ...value,
      deleted: !value?.deleted,
    });
  };

  const fileName = file?.name || url || t("templateEdit.uploadEmpty");

  return (
    <OGraphicTemplateFormRow label={label}>
      <div className="flex justify-between items-center gap-4">
        {/* File select */}
        <div className="flex-1">
          <div className="flex justify-between items-center ">
            <div className="flex items-center gap-2.5">
              <div
                onClick={handleOpenFile}
                className="flex cursor-pointer items-center underline gap-2"
              >
                <AFolderUploadIcon className="w-8 h-8" />
                {t("templateEdit.chosenFile")}
              </div>

              <span className="text-sm text-muted-foreground">{fileName}</span>

              <Input ref={inputRef} type="file" className="hidden" onChange={handleFileChange} />
            </div>

            <div onClick={handleRemove} className="cursor-pointer">
              <X size={24} className="text-red-500" />
            </div>
          </div>
          <AFieldError>{error?.message}</AFieldError>
        </div>
        {/* preview + delete */}
        <div className="flex gap-[28px] items-center">
          <div className="h-[28px] border-l" />

          <div className="flex gap-12 items-center">
            <img src={url || uploadEmpty} alt={t("templateEdit.chosenFile")} />

            <AButton
              type="button"
              disabled={!url}
              className={cn(
                !url && "invisible",
                "w-[92px]",
                value?.deleted
                  ? "border-green-500 text-green-500 hover:text-green-500"
                  : "border-red-500 text-red-500 hover:text-red-500",
              )}
              variant="outline"
              onClick={handleChangeStatusImage}
            >
              {value?.deleted ? t("templateEdit.undo") : t("common:button.delete")}
            </AButton>
          </div>
        </div>
      </div>
    </OGraphicTemplateFormRow>
  );
};
