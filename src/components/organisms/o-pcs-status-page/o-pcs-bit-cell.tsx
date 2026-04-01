import { colorPCSStatus } from "./o-pcs-status-helper";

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
    const normal = `${colorPCSStatus.normal.background}`;
    const alert = `${colorPCSStatus.alert.background} hover:bg-[#FFCA59]`;
    const blue = `${colorPCSStatus.blue.background} hover:bg-[#A7BAEB]`;
    const white = "bg-white hover:bg-gray-100";
    // không có định nghĩa
    if (!defined) return normal;

    // BIT = 1

    if (isOnBit) {
      if (errorFlg === "1") return alert; //  vàng
      if (errorFlg === "0") return blue; //  xanh
      return normal; //  xám (null)
    }

    // BIT = 0

    if (!isOnBit) {
      return defined ? white : normal;
    }
    return normal; // fallback
  };

  const background = renderColor();
  return (
    <div
      className={cn(
        "size-6 aspect-square border-gray-300 cursor-pointer rounded border ",
        background,
      )}
      onMouseEnter={() => {
        if (canHover) onHover?.({ name: errorName, colorBg: renderColor() });
      }}
      onMouseLeave={() => onLeave?.()}
    />
  );
}
