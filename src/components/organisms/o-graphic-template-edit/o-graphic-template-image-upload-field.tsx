import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  type ImageKeyTemplateEdit,
  type ImageTemplateFieldKeys,
  type TemplateFormValues,
  type UrlKeyTemplateEdit,
} from "./o-graphic-template-edit-schema";
import { OGraphicTemplateFormRow } from "./o-graphic-template-form-row";

import uploadEmpty from "@/assets/images/uploadEmpty.png";
import { AButton } from "@/components/atoms/a-button";
import { AFieldError } from "@/components/atoms/a-field";
import { AFolderUploadIcon } from "@/components/atoms/a-icon";
import { AImagePreview } from "@/components/atoms/a-image-preview";
import { Input } from "@/components/ui/input";
import { getFullUrl } from "@/lib/helpers/get-url-helper";
import { cn } from "@/lib/utils";

interface Props<T extends ImageTemplateFieldKeys> {
  name: T;
  label: string;
  imageKey: ImageKeyTemplateEdit<T>;
  urlKey: UrlKeyTemplateEdit<T>;
  isDefault?: boolean;
  showDivider?: boolean;
  isTemplateDeleteFlag?: boolean;
  updateTime: string;
}

export const OGraphicTemplateImageUploadField = <T extends ImageTemplateFieldKeys>({
  name,
  label,
  imageKey,
  urlKey,
  isDefault = false,
  showDivider = true,
  isTemplateDeleteFlag,
  updateTime,
}: Props<T>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation("graphic-template");
  const { setValue, watch, control } = useFormContext<TemplateFormValues>();

  const value = watch(name);
  const imageSizeMode = watch("imageSizeMode");
  const imageWidth = watch("imageWidth");
  const imageHeight = watch("imageHeight");

  const {
    fieldState: { error },
  } = useController({
    name,
    control,
  });

  const file = value?.[imageKey] as File | undefined;
  const url = value?.[urlKey] as string;

  const handleOpenFile = () => {
    if (isTemplateDeleteFlag) {
      return;
    }
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFile = e.target.files?.[0];
    if (!newFile) return;

    setValue(
      name,
      {
        ...value,
        [imageKey]: newFile,
      },
      { shouldValidate: true },
    );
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
  useEffect(() => {
    if (value && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [value]);
  const fileName = file?.name;

  const truncateMiddle = (name: string, maxChars: number) => {
    if (!name || name.length <= maxChars) return name;
    const keep = Math.floor(maxChars / 2);
    return name.slice(0, keep) + "..." + name.slice(-keep);
  };

  const textRef = useRef<HTMLDivElement>(null);
  const [maxChars, setMaxChars] = useState(30);

  useEffect(() => {
    if (!textRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width;
      // ~8px per char với text-sm (0.875rem)
      setMaxChars(Math.floor(width / 8));
    });

    observer.observe(textRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <OGraphicTemplateFormRow classNameLabel="max-w-[200px]" label={label} showDivider={showDivider}>
      <div className="flex justify-between items-center  gap-4">
        {/* File select */}
        <div className="flex-1  min-w-0">
          <div className="flex justify-between items-center gap-4 ">
            <div className="flex items-center gap-2.5 w-full min-w-0 ">
              <div
                onClick={handleOpenFile}
                className={cn(
                  "flex min-w-[160px] items-center underline gap-2",
                  isTemplateDeleteFlag
                    ? "opacity-50 cursor-not-allowed text-gray-400"
                    : "cursor-pointer text-primary",
                )}
              >
                <AFolderUploadIcon className="w-8 h-8" />
                {t("templateEdit.chosenFile")}
              </div>

              <div ref={textRef} title={fileName} className="text-sm text-slate-400 w-full min-w-0">
                {fileName ? truncateMiddle(fileName, maxChars) : t("templateEdit.uploadEmpty")}
              </div>

              <Input
                accept="image/jpeg, image/png, image/gif"
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div onClick={handleRemove} className="cursor-pointer ">
              <X size={24} className="text-red-500" />
            </div>
          </div>
          <AFieldError>{error?.message}</AFieldError>
        </div>
        {/* preview + delete */}
        <div className="flex gap-4 xl:gap-4   items-center">
          <div className="h-[28px] border-l" />

          <div className="flex gap-4 xl:gap-12 items-center">
            {!value?.deleted ? (
              <AImagePreview
                urlEmpty={uploadEmpty}
                className="w-[36px] h-[36px]"
                url={url ? `${getFullUrl(url)}?t=${updateTime}` : undefined}
                classNameContent="w-auto p-2 outline-none"
                imageWidth={imageSizeMode === "1" ? imageWidth : undefined}
                imageHeight={imageSizeMode === "1" ? imageHeight : undefined}
                imageSizeMode={imageSizeMode}
              />
            ) : (
              <div className="w-[36px] h-[36px]" />
            )}

            <div className="w-[92px]">
              {!isDefault && !!url && (
                <AButton
                  disabled={isTemplateDeleteFlag}
                  type="button"
                  variant={value?.deleted ? "default" : "outline"}
                  className={cn(
                    "w-[92px]",
                    value?.deleted
                      ? ""
                      : "bg-white border-red-500 text-red-500 hover:text-white hover:bg-red-500",
                    isTemplateDeleteFlag && "opacity-50 cursor-not-allowed",
                  )}
                  onClick={!isTemplateDeleteFlag ? handleChangeStatusImage : undefined}
                >
                  {value?.deleted ? t("templateEdit.undo") : t("common:button.delete")}
                </AButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </OGraphicTemplateFormRow>
  );
};
