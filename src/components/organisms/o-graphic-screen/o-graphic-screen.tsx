"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { GraphicRenderer } from "./o-graphic-render";

import { ASelect } from "@/components/atoms/a-select";
import { useGraphicQuery } from "@/services/hooks/use-graphic";

const GRAPHIC_OPTIONS = [
  { label: "Loại 1", value: 1 },
  { label: "Loại 2", value: 2 },
  { label: "Loại 3", value: 3 },
  { label: "Loại 4", value: 4 },
  { label: "Loại 5", value: 5 },
  { label: "Loại 6", value: 6 },
];

const graphicOptions = GRAPHIC_OPTIONS.map((item) => ({
  label: item.label,
  value: String(item.value),
}));
export function OGraphicScreen() {
  const { t } = useTranslation("graphic");
  const [graphicId, setGraphicId] = React.useState<number>(GRAPHIC_OPTIONS[0].value);
  const { data } = useGraphicQuery(graphicId);

  return (
    <div className="flex h-full w-full flex-col gap-4">
      {/* Select */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="max-w-sm">
          <ASelect
            label={t("selected.label")}
            value={String(graphicId)}
            options={graphicOptions || []}
            onChange={(val) => setGraphicId(Number(val))}
            className="w-full"
            clearable
          />
        </div>
      </div>

      <div className="relative h-[800px] rounded-lg bg-white shadow-sm overflow-hidden">
        {data?.map((item) => (
          <GraphicRenderer key={item.graphicId} item={item} />
        ))}
      </div>
    </div>
  );
}
