import type { GraphicObjectList } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useGraphicMutations } from "@/services/hooks/use-graphic";

interface OGraphicDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  graphics: Row<GraphicObjectList>["original"][];
  onSuccess?: () => void;
}

export const OGraphicDeleteDialog = ({
  open,
  graphics,
  onOpenChange,
  onSuccess,
}: OGraphicDeleteDialogProps) => {
  const { removeMany, isDeletingMany } = useGraphicMutations();
  const handleDelete = async () => {
    if (!graphics.length) return;
    await removeMany(graphics.map((g) => Number(g.graphicId)));
    onSuccess?.();
    onOpenChange?.(false);
  };
  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={isDeletingMany}
      onDelete={handleDelete}
      onOpenChange={onOpenChange}
    />
  );
};
