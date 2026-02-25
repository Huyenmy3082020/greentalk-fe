import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { PointGraphicItem } from "./o-point-graphic-item";

import type { GraphicGetPointStatusResponse, GraphicObject } from "@/types";

interface Props {
  dataGraphicObjects: GraphicObject[];
  dataPointStatus: (GraphicGetPointStatusResponse | undefined)[];
}

export const PointStatusLayer = ({ dataGraphicObjects, dataPointStatus }: Props) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { t } = useTranslation("graphic");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setSelectedId(null);
    };

    document.addEventListener("mousedown", handleClick);

    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref}>
      {dataGraphicObjects.map((obj, index) => {
        const status = dataPointStatus[index];

        if (!status) return null;

        return (
          <PointGraphicItem
            key={obj.graphicObjectId}
            obj={obj}
            status={status}
            selected={selectedId === obj.graphicObjectId}
            onSelect={() => setSelectedId(obj.graphicObjectId)}
            t={t}
          />
        );
      })}
    </div>
  );
};
