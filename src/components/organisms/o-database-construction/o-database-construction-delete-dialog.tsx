import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useDeleteFileMutation } from "@/services/hooks";

interface ODatabaseConstructionDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export const ODatabaseConstructionDeleteDialog = ({
  open,
  onSuccess,
  onOpenChange,
}: ODatabaseConstructionDeleteDialogProps) => {
  const { deleteFile, isDeleting } = useDeleteFileMutation();
  const handleDelete = async () => {
    deleteFile();
    onSuccess?.();
    onOpenChange?.(false);
  };
  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeleting}
      onDelete={handleDelete}
      onOpenChange={onOpenChange}
    />
  );
};
