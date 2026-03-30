import { useTranslation } from "react-i18next";

import OPcsBitCell from "./o-pcs-bit-cell";
import {
  colorPCSStatus,
  getPointRawValue,
  isCommError,
  parseBits,
  parseJP,
  toHex4,
} from "./o-pcs-status-helper";

import type { BitIndex, HoveredBit, NormalizedPoint, PcsStatusMap } from "@/types";

import { Content2 } from "@/components/atoms/a-typography/a-typography";
import { cn } from "@/lib/utils";

// Thứ tự hiển thị: bit cao (MSB bên trái) → bit thấp (LSB bên phải)
const HIGH_BITS: BitIndex[] = [15, 14, 13, 12, 11, 10, 9, 8]; // nhóm trái
const LOW_BITS: BitIndex[] = [7, 6, 5, 4, 3, 2, 1, 0]; // nhóm phải

interface PointRowProps {
  point: NormalizedPoint;
  statusMap: PcsStatusMap;
  onBitHover: (payload: HoveredBit) => void;
  onBitLeave: () => void;
}

export default function PointRow({ point, statusMap, onBitHover, onBitLeave }: PointRowProps) {
  const raw = getPointRawValue(point, statusMap);
  const commErr = isCommError(raw);
  const bits = parseBits(raw);
  const { t } = useTranslation("pcs-status");

  const hasAlert = bits?.some(
    (b, i) => b === "1" && point.bitErrorFlgs[i] === "1" && !!point.bitErrorNames[i],
  );
  const hasNormal = point.bitErrorNames.every((name) => !name);
  const hexText = raw === undefined ? "" : commErr ? t(`${raw}`) : toHex4(raw);
  const bitProps = { point, bits, rawValue: raw, onHover: onBitHover, onLeave: onBitLeave };
  const { pcs, status } = parseJP(point?.pointName || "");

  const { i18n } = useTranslation();
  return (
    <div className="flex gap-3 xl:gap-17.5  items-center border-b border-gray-100 py-4 rounded-2xl  hover:bg-gray-50/60 last:border-b-0">
      <Content2
        className={cn(
          "w-[30%] h-8  rounded pl-4 flex items-center  ",
          hasNormal && "bg-gray-400 text-white",
        )}
      >
        {pcs && status ? t("pcs_status", { pcs, status }) : point.pointName}
      </Content2>

      <div className="flex flex-1 items-center justify-between gap-4">
        <div className="flex gap-3">
          {/* Nhóm bit cao: bit15 ~ bit8 */}
          <div className="flex gap-1">
            {HIGH_BITS.map((i) => (
              <OPcsBitCell key={i} bitIndex={i} {...bitProps} />
            ))}
          </div>
          <div className="border-r" />
          {/* Nhóm bit thấp: bit7 ~ bit0 */}
          <div className="flex gap-1">
            {LOW_BITS.map((i) => (
              <OPcsBitCell key={i} bitIndex={i} {...bitProps} />
            ))}
          </div>
        </div>

        {/* Hex value badge */}
        <div
          className={cn(
            " h-8 shrink-0 border text-foreground text-sm font-medium rounded  bg-white not-first:flex justify-center items-center",
            hasNormal && `${colorPCSStatus.normal.background} text-white `,
            !!commErr && `${colorPCSStatus.error.background}  `,
            !commErr && hasAlert && `${colorPCSStatus.alert.background}  `,
            i18n.language === "en" ? "w-40" : "w-27.5",
          )}
        >
          {hexText}
        </div>
      </div>
    </div>
  );
}
