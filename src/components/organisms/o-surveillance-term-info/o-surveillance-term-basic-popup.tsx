import { useNavigate } from "react-router";

import { ADialog } from "@/components/atoms/a-dialog";
import { AInput } from "@/components/atoms/a-input";

interface Props {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export const OSurveillanceTermBasicPopup = ({ open, onOpenChange }: Props) => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };
  return (
    <ADialog
      open={open}
      disableOutsideClick
      onOpenChange={onOpenChange}
      title="上下限監視登録基本情報"
      confirmText="設定"
      onCancel={handleBack}
    >
      <AInput label="監視名称" placeholder="監視名称" />
    </ADialog>
  );
};
