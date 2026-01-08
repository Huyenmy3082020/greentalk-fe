import { Link } from "react-router";

import { AButton } from "@/components/atoms/a-button";
import { OPointInfoEditForm } from "@/components/organisms/o-point-info-edit";
import { ROUTES } from "@/lib/configs";

export default function PointInfoEditPage() {
  return (
    <div className="space-y-6">
      <OPointInfoEditForm />
      <div className="flex justify-end gap-4">
        <AButton type="button" variant="outline" className="min-w-[154px]" size="lg">
          <Link to={ROUTES.DASHBOARD.UTILITY.POINT_INFO}>一覧へ戻る</Link>
        </AButton>
        <AButton type="submit" form="point-info-edit-form" className="min-w-[154px]" size="lg">
          登録
        </AButton>
      </div>
    </div>
  );
}
