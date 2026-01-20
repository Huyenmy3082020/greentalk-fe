// o-group-point-connect.tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { OGroupPointConnectTableRegister } from "./o-group-point-connect-table-register";
import { OGroupPointConnectTableSelect } from "./o-group-point-connect-table-select";

import type { PointTableRow } from "@/types";

import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  initialSelectData: PointTableRow[];
  initialRegisterData: PointTableRow[];
}

export const OGroupPointConnect = ({ initialSelectData, initialRegisterData }: Props) => {
  const [selectData, setSelectData] = useState<PointTableRow[]>(initialSelectData);
  const [registerData, setRegisterData] = useState<PointTableRow[]>(initialRegisterData);

  /** + : Select -> Register */
  const handleAddPoint = (point: PointTableRow) => {
    setSelectData((prev) => prev.filter((p) => p.pointId !== point.pointId));
    setRegisterData((prev) => [...prev, point]);
  };

  /** - : Register -> Select */
  const handleRemovePoint = (point: PointTableRow) => {
    setRegisterData((prev) => prev.filter((p) => p.pointId !== point.pointId));
    setSelectData((prev) => [...prev, point]);
  };
  const { t } = useTranslation("point-group");
  return (
    <>
      <H6>{t("title")}</H6>
      <div className="space-y-6">
        {/* Base info */}
        <Card className="border border-border">
          <CardContent className="space-y-3">
            {/* Row 1 */}
            <div className="grid grid-cols-[120px_1fr] items-center">
              <Subtitle1 className="font-semibold">ID</Subtitle1>
              <Subtitle1 className="text-muted-foreground font-semibold">2</Subtitle1>
            </div>

            {/* Divider */}
            <div className="border-t" />

            {/* Row 2 */}
            <div className="grid grid-cols-[120px_1fr] items-center pt-3">
              <Subtitle1 className="font-semibold">グループ名</Subtitle1>
              <Subtitle1 className=" text-muted-foreground font-semibold">テスト用</Subtitle1>
            </div>
          </CardContent>
        </Card>

        <H6>{t("pointRegistrationTitle")}</H6>
        {/* Tables */}
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardContent>
              <OGroupPointConnectTableRegister
                data={registerData}
                isLoading={false}
                onRemove={handleRemovePoint}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <OGroupPointConnectTableSelect
                data={selectData}
                isLoading={false}
                onAdd={handleAddPoint}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};
