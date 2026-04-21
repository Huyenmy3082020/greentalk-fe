import { useState } from "react";

import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ImagePreviewProps = {
  url?: string;
  urlEmpty?: string;
  className?: string;
  classNameContent?: string;
  imageWidth?: string | number;
  imageHeight?: string | number;
  imageSizeMode?: string;
};

export const AImagePreview = ({
  url,
  className,
  urlEmpty,
  classNameContent,
  imageWidth,
  imageHeight,
  imageSizeMode,
}: ImagePreviewProps) => {
  const [open, setOpen] = useState(false);
  const content = (
    <div
      className={cn(
        `relative  rounded-md overflow-hidden `,
        url ? "cursor-pointer" : "cursor-default",
        className,
      )}
    >
      <img src={url || urlEmpty} className="w-full h-full object-cover" />
    </div>
  );

  if (!url) {
    return content;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{content}</DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className={cn(
          "p-2 opacity-50 bg-transparent border-none",
          imageSizeMode !== "1" ? "max-w-[600px]" : "w-max",
          classNameContent,
        )}
        // style={imageSizeMode === "1" ? undefined : { width: "max-content", maxWidth: "none" }}
        style={{ width: "max-content", maxWidth: "none" }}
      >
        <img
          src={url}
          className="w-auto h-auto object-contain mx-auto"
          onClick={() => setOpen(false)}
          style={{
            width: imageWidth ? `${imageWidth}px` : undefined,
            height: imageHeight ? `${imageHeight}px` : undefined,
          }}
        />
      </DialogContent>
    </Dialog>
  );
};
