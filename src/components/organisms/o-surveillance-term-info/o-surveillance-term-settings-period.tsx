import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export const OSurveillanceTermSettingsPeriod = () => {
  return (
    <div className="flex flex-col gap-2">
      <H6>監視期間設定</H6>
      <Card className="flex-1 border-none py-4 gap-6">
        <CardContent className="px-4 space-y-4">
          <ARadioGroup
            variant="horizontal"
            items={[
              {
                label: "通常期間監視",
                id: "1",
                value: "1",
              },
              {
                label: "特殊期間監視",
                id: "2",
                value: "2",
              },
            ]}
          />
          <div className="space-y-1">
            <Subtitle1>開始日付</Subtitle1>
            <div className="flex items-center gap-4">
              <ASelect label="月" placeholder="月" />
              <ASelect label="日" placeholder="日" />
            </div>
          </div>
          <div className="space-y-1">
            <Subtitle1>終了日付</Subtitle1>
            <div className="flex items-center gap-4">
              <ASelect label="月" placeholder="月" />
              <ASelect label="日" placeholder="日" />
            </div>
          </div>
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton>変更</AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
