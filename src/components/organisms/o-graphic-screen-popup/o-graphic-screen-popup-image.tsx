"use client";

import { Separator } from "@radix-ui/react-separator";
import { Upload } from "lucide-react";

import { AGenericModal } from "./o-graphic-screen-popup-render";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ImageModal({ open, onClose }: Props) {
  return (
    <AGenericModal
      open={open}
      onClose={onClose}
      title="画像"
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
        {/* upload area */}
        <div className="bg-[#F8FAFC] rounded-lg p-6 flex flex-col items-center justify-center gap-2 border border-dashed border-gray-300">
          <div className="flex flex-col items-center justify-center rounded-lg bg-gray-100 p-8">
            <div className="bg-yellow-400 p-2 rounded">
              <Upload size={18} className="text-white" />
            </div>
            <p className="text-green-600 mt-2">ファイル選択</p>
            <p className="text-sm text-gray-500">ファイルが選択されていません</p>
          </div>

          <span className="text-sm text-green-600 font-medium">ファイル選択</span>

          <span className="text-xs text-gray-500">ファイルが選択されていません</span>
        </div>
        <Separator className="h-px w-full bg-gray-200" />

        {/* width height */}
        <div className="grid grid-cols-2 gap-6">
          <div className="flex items-end gap-2">
            <AInput label="画像幅" defaultValue="500" />
            <span className="text-sm pb-1">px</span>
          </div>

          <div className="flex items-end gap-2">
            <AInput label="画像高" defaultValue="500" />
            <span className="text-sm pb-1">px</span>
          </div>
        </div>

        {/* link setting */}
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
