"use client";

import { useQueryStates } from "nuqs";
import { useMemo, useRef } from "react";

import { mapGraphicObjectResponse } from "../o-graphic-screen/o-graphic-helper";
import { GraphicRenderer } from "../o-graphic-screen/o-graphic-render";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASwitch } from "@/components/atoms/a-switch";
import { Body2 } from "@/components/atoms/a-typography";
import { searchParams } from "@/lib/configs";
import { useGraphicQuery } from "@/services/hooks/use-graphic";

export function OGraphicEditScreen() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [params] = useQueryStates(searchParams);

  const { data } = useGraphicQuery(Number(params.grid));

  console.log("data", data);
  const dataGraphicObject = useMemo(() => {
    if (!data) return null;
    return data.map((item) => mapGraphicObjectResponse(item));
  }, [data]);

  // const hasType4 = useMemo(() => {
  //   if (!dataGraphicObject) return false;
  //   return dataGraphicObject.some((item) => item.graphicItemId === GraphicItemType.GRAPH);
  // }, [dataGraphicObject]);

  return (
    <div className="flex h-full w-full gap-6">
      {/* LEFT - Canvas */}
      <div className="flex-[3]">
        <div className="h-full rounded-xl bg-white p-6 overflow-auto">
          <div ref={canvasRef} className="relative w-full h-full">
            {dataGraphicObject?.map((item) => (
              <GraphicRenderer key={item.graphicObjectId} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT - Control Panel */}
      <div className="flex-[0.8] flex flex-col gap-5">
        {/* Form Card */}
        <div className="rounded-xl bg-white p-5 flex flex-col gap-4">
          <AInput label="タイトル" />
          <AInput label="説明" />

          <div className="flex items-center gap-2">
            <Body2 className="text-foreground">ポップアップ表示</Body2>
            <ASwitch
              id="popupEnabled"
              name="popupEnabled"
              checked={false}
              size="sm"
              onCheckedChange={() => {}}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white  p-5 flex flex-col gap-4">
          <AButton className="w-full">背景画像</AButton>
          <AButton className="w-full">テキスト</AButton>
          <AButton className="w-full">スクロールテキスト</AButton>
          <AButton className="w-full">グラフ</AButton>
          <AButton className="w-full">画像</AButton>
          <AButton className="w-full">ポイント</AButton>
        </div>

        <div className="flex justify-end mt-24">
          <AButton variant="outline" className="w-1/2">
            一覧へ戻る
          </AButton>
        </div>
      </div>
    </div>
  );
}
