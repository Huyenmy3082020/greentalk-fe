import { Separator } from "@radix-ui/react-separator";
import React from "react";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export const OSurveillanceTermSettingsBasic = () => {
  const data = React.useMemo(() => {
    return [
      { label: "監視名称", value: "上下限監視_電流1" },
      {
        label: "サイクル",
        value: "30 分",
      },
      {
        label: "マスク時間",
        value: "0 分",
      },
      {
        label: "デマンド用単位",
        value: "Wh",
      },
      {
        label: "瞬時電力の使用",
        value: "point test",
      },
      {
        label: "予測平均設定",
        value: "加重移動平均",
      },
    ];
  }, []);
  return (
    <div className="flex flex-col gap-2">
      <H6>監視基本情報</H6>
      <Card className="flex-1 border-none py-4 gap-6">
        <CardContent className="px-4 space-y-2">
          {data.map((item, index) => {
            return (
              <div key={index} className="w-full">
                {index !== 0 && (
                  <Separator orientation="vertical" className="h-px bg-gray-200 mb-2" />
                )}
                <div className="flex gap-2">
                  <Subtitle1 className="min-w-[132px]">{`${item.label}:`}</Subtitle1>
                  <Content1 className="text-secondary-foreground">{`${item.value}`}</Content1>
                </div>
              </div>
            );
          })}
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton>変更</AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
