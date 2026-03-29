import type { BitIndex, HoveredBit, NormalizedPoint } from "@/types";

import { cn } from "@/lib/utils";

interface OPcsBitCellProps {
  bitIndex: BitIndex;
  point: NormalizedPoint;
  bits: string[] | null;
  onHover?: (payload: HoveredBit) => void;
  onLeave?: () => void;
}

export default function OPcsBitCell({ bitIndex, point, bits, onHover, onLeave }: OPcsBitCellProps) {
  const errorName = point.bitErrorNames[bitIndex];
  const errorFlg = point.bitErrorFlgs[bitIndex];

  const isOnBit = bits ? bits[bitIndex] === "1" : false;
  const defined = !!errorName;

  const isGray = !defined || (isOnBit && errorFlg === null) || (!isOnBit && errorFlg === null);

  const canHover = !isGray;

  const renderColor = () => {
    // không có định nghĩa
    if (!defined) return "bg-gray-400";

    // BIT = 1

    if (isOnBit) {
      if (errorFlg === "1") return "bg-[#f59e0b]"; //  vàng
      if (errorFlg === "0") return "bg-[#93c5fd]"; //  xanh
      return "bg-gray-400"; //  xám (null)
    }

    // BIT = 0

    if (!isOnBit) {
      return defined ? "bg-white" : "bg-gray-400";
    }
    return "bg-gray-400"; // fallback
  };
  return (
    <div
      title={canHover ? errorName : undefined}
      className={cn("min-w-6 min-h-8 border-gray-300  rounded border ", renderColor())}
      onMouseEnter={() => {
        if (canHover) onHover?.({ name: errorName, colorBg: renderColor() });
      }}
      onMouseLeave={() => onLeave?.()}
    />
  );
}
