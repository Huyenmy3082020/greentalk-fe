import { ADialog } from "@/components/atoms/a-dialog";
import { AInput } from "@/components/atoms/a-input";

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export const OSurveillanceTermBasicPopup = ({ open, onOpenChange }: Props) => {
  return (
    <ADialog
      open={open}
      disableOutsideClick
      onOpenChange={onOpenChange}
      title="上下限監視登録基本情報"
      confirmText="設定"
    >
      <AInput label="監視名称" placeholder="監視名称" />
    </ADialog>
  );
};
