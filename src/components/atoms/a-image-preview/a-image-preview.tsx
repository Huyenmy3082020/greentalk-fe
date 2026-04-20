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
    <Dialog>
      <DialogTrigger asChild>{content}</DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className={cn(
          "p-2  opacity-50",
          imageSizeMode !== "1" ? "max-w-[600px]" : "w-max",
          classNameContent,
        )}
        style={imageSizeMode === "1" ? { width: "max-content", maxWidth: "none" } : undefined}
      >
        <img
          src={url}
          className="w-auto h-auto object-contain mx-auto"
          style={{
            width: imageWidth ? `${imageWidth}px` : undefined,
            height: imageHeight ? `${imageHeight}px` : undefined,
          }}
        />
      </DialogContent>
    </Dialog>
  );
};
