import type { GraphicTemplate } from "@/types/graphic-template";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useGraphicTemplateMutations } from "@/services/hooks/use-graphic-template";

interface OGraphicTemplateDeleteDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  graphicsTemplate: Row<GraphicTemplate>["original"][];
  onSuccess?: () => void;
}

export const OGraphicTemplateDeleteDialog = ({
  open,
  graphicsTemplate,
  onOpenChange,
  onSuccess,
}: OGraphicTemplateDeleteDialogProps) => {
  const { removeMany, isDeletingMany } = useGraphicTemplateMutations();
  const handleDelete = async () => {
    try {
      if (!graphicsTemplate.length) return;
      await removeMany(graphicsTemplate.map((g) => Number(g.templateId)));
    } finally {
      onSuccess?.();
      onOpenChange?.(false);
    }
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
