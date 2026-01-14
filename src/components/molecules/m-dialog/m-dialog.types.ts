import type { ADialogProps } from "@/components/atoms/a-dialog";

export type MConfirmDeleteDialogProps = {
  title?: string;
  open?: boolean;
  isLoading?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  onDelete: () => void;
} & ADialogProps;
