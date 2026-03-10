"use client";

import { useState } from "react";

import { AExpandableSetting } from "./o-graphic-screen-popup-expandable";
import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { ACheckbox } from "@/components/atoms/a-checkbox";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import { ASelect } from "@/components/atoms/a-select";
import { Content1 } from "@/components/atoms/a-typography";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function PointModal({ open, onClose }: Props) {
  const [border, setBorder] = useState(true);
  const [analog, setAnalog] = useState(true);
  const [position, setPosition] = useState("top");

  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title="ポイント"
      footer={
        <>
          <AButton variant="outline" onClick={onClose}>
            中止
          </AButton>
          <AButton>保存</AButton>
        </>
      }
    >
      <div className="flex flex-col gap-6 w-full">
        {/* point */}
        <ASelect
          label="ポイント"
          options={[
            { label: "デマンドグラフ（６０分）", value: "p1" },
            { label: "ポイント名称", value: "p2" },
          ]}
        />

        {/* template */}
        <ASelect
          label="テンプレート"
          options={[
            { label: "ドキュメント", value: "doc" },
            { label: "テンプレート2", value: "temp2" },
          ]}
        />

        {/* text options */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <ASelect
              label="文字サイズ"
              defaultValue="16"
              options={[
                { label: "12", value: "12" },
                { label: "14", value: "14" },
                { label: "16", value: "16" },
                { label: "18", value: "18" },
              ]}
            />
            <span className="text-sm pb-1">px</span>
          </div>

          <ASelect
            label="文字色"
            defaultValue="#FF00FF"
            options={[
              { label: "#FF00FF", value: "#FF00FF" },
              { label: "#000000", value: "#000000" },
            ]}
          />
        </div>

        {/* border */}
        <AExpandableSetting title="ボーダー" checked={border} onCheckedChange={setBorder}>
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
            <ASelect
              label="ボーダー色"
              options={[
                { label: "#808080", value: "#808080" },
                { label: "#000000", value: "#000000" },
              ]}
            />

            <div className="h-8 w-px bg-gray-300" />

            <ASelect
              label="ボーダー種類"
              options={[
                { label: "一本線", value: "solid" },
                { label: "点線", value: "dashed" },
              ]}
            />
          </div>
        </AExpandableSetting>

        {/* analog value */}
        <ACheckbox checked={analog} onCheckedChange={() => setAnalog(!analog)} label="アナログ値" />

        {/* display position */}
        <div className="flex items-center gap-6">
          <span className="text-sm">表示位置</span>

          <ARadio
            value={position}
            onValueChange={setPosition}
            className="flex items-center gap-6"
            orientation="horizontal"
          >
            <ARadioItem value="top" className="p-2" />
            <Content1> a</Content1>
            <ARadioItem value="bottom" />
            <Content1>b</Content1>
            <ARadioItem value="left" />
            <Content1>c</Content1>
            <ARadioItem value="right" />
            <Content1>d</Content1>
          </ARadio>
        </div>

        {/* link */}
        <ASelect
          label="リンク設定"
          options={[
            { label: "管理グラフ（リアルタイム）", value: "realtime" },
            { label: "管理グラフ（履歴）", value: "history" },
          ]}
        />
      </div>
    </AGenericModal>
  );
}
