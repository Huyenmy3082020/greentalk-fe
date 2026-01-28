interface RenderCellProps {
  text: string;
  color?: string | null;
  backColor?: string | null;

  /** NEW */
  showAction?: boolean; // hiển thị icon "..."
  onActionClick?: () => void; // click icon
  align?: "left" | "center"; // căn giữa khi cần
}
import { MoreHorizontal } from "lucide-react";

export function renderCellDisplay({
  text,
  color,
  backColor,
  showAction,
  onActionClick,
  align = "left",
}: RenderCellProps) {
  return (
    <div
      className={`flex items-center gap-1 ${
        align === "center" ? "justify-center" : "justify-start"
      }`}
    >
      <span
        style={{
          color: color ?? undefined,
          backgroundColor: backColor ?? undefined,
        }}
        className="text-sm"
      >
        {text}
      </span>

      {showAction && (
        <MoreHorizontal
          className="h-4 w-4 cursor-pointer text-muted-foreground hover:text-foreground"
          onClick={onActionClick}
        />
      )}
    </div>
  );
}
