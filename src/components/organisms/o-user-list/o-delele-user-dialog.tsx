import type { User, UserDeleteRequest } from "@/types";
import type { Row } from "@tanstack/react-table";

import { MConfirmDeleteDialog } from "@/components/molecules/m-dialog";
import { useUserMutations } from "@/services/hooks/use-list-user";

interface ODeleteUserDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  users: Row<User>["original"][];
  onSuccess?: () => void;
}

export const ODeleteUserDialog = ({
  open,
  users,
  onOpenChange,
  onSuccess,
}: ODeleteUserDialogProps) => {
  const { remove, isDeleting } = useUserMutations();

  const handleDeleteUser = async () => {
    const dto: UserDeleteRequest = {
      userIdList: users.map((user) => String(user.userId)),
    };

    await remove(dto);
    onSuccess?.();
    onOpenChange?.(false);
  };

  return (
    <MConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      onDelete={handleDeleteUser}
      isLoading={isDeleting}
    />
  );
};
