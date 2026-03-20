import type { AAlertDialogProps } from "@/components/atoms/a-alert-dialog";

export type MConfirmDeleteDialogProps = {
  title?: string;
  open?: boolean;
  isLoading: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  onDelete: () => void;
} & AAlertDialogProps;
