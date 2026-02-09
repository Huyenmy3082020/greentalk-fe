import { MoreHorizontal } from "lucide-react";

interface RenderCellProps {
  text?: string;
  color?: string | null;
  backColor?: string | null;
  isAlert?: boolean;
  showAction?: boolean;
  onActionClick?: () => void;
  align?: "left" | "center";
  children?: React.ReactNode;
}
export function PointRenderCellDisplay({
  text,
  color,
  backColor,
  isAlert = false,
  showAction,
  onActionClick,
  align = "left",
  children,
}: RenderCellProps) {
  return (
    <div
      className={`flex items-center gap-1 ${
        align === "center" ? "justify-center" : "justify-start"
      }`}
    >
      {children ? (
        children
      ) : (
        <span
          className={`text-sm ${isAlert ? "px-3 py-2 rounded" : ""}`}
          style={{
            color: color || undefined,
            backgroundColor: isAlert ? backColor || undefined : undefined,
            whiteSpace: "pre-line",
          }}
        >
          {text}
        </span>
      )}

      {showAction && (
        <MoreHorizontal
          className="h-4 w-4 cursor-pointer text-muted-foreground hover:text-foreground"
          onClick={onActionClick}
        />
      )}
    </div>
  );
}
