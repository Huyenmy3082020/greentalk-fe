import { MoreHorizontal } from "lucide-react";

interface RenderCellProps {
  text: string;
  color?: string | null;
  backColor?: string | null;

  showAction?: boolean;
  onActionClick?: () => void;
  align?: "left" | "center";
}

export function PointRenderCellDisplay({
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
          whiteSpace: "pre-line",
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
