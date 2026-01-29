import type { ADialogProps } from "@/components/atoms/a-dialog";

export type MPointSelectPopupProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
} & ADialogProps;
