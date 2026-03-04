import type { GraphicTemplate } from "@/types/graphic-template";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";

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
  // const { removeMany, isDeletingMany } = useGraphicTemplateMutations();
  const handleDelete = async () => {
    if (!graphicsTemplate.length) return;
    // await removeMany(graphicsTemplate.map((g) => Number(g.templateId)));
    onSuccess?.();
    onOpenChange?.(false);
  };
  return (
    <MConfirmDeleteDialog
      open={open}
      isLoading={false}
      onDelete={handleDelete}
      onOpenChange={onOpenChange}
    />
  );
};
