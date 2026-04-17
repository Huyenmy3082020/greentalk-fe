import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ImagePreviewProps = {
  url?: string;
  urlEmpty?: string;
  className?: string;
  classNameContent?: string;
};

export const AImagePreview = ({
  url,
  className,
  urlEmpty,
  classNameContent,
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

      <DialogContent showCloseButton={false} className={cn("max-w-[600px] p-2", classNameContent)}>
        <img src={url} className="w-full h-auto object-contain opacity-50" />
      </DialogContent>
    </Dialog>
  );
};
