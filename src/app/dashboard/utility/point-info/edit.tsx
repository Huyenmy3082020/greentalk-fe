import { useQueryStates } from "nuqs";
import { useNavigate } from "react-router";

import type { PointInfo } from "@/types";

import { APageLoading } from "@/components/atoms/a-loading";
import { OPointInfoEditForm } from "@/components/organisms/o-point-info-edit";
import { transformPointInfoCreate } from "@/components/organisms/o-point-info-edit/o-point-info-edit.helper";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { searchParams } from "@/lib/search-params";
import { usePointInfoDetailQuery, usePointInfoMutations } from "@/services/hooks";

export default function PointInfoEditPage() {
  const navigate = useNavigate();
  const [params] = useQueryStates(searchParams);

  const { data: pointInfoDetail, isLoading } = usePointInfoDetailQuery({
    pointInfoId: params.pid,
  });

  const { create, update, isMutating } = usePointInfoMutations();

  const handleCreate = async (data: PointInfo) => {
    const transformedData = transformPointInfoCreate(data);
    await create(transformedData, {
      onSuccess: ({ data: pointInfo, message }) => {
        console.log("complete", pointInfo);
        notification.success(message);
        navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT_COMPLETE, {
          state: {
            pointInfo,
          },
        });
      },
    });
  };

  const handleUpdate = async (data: PointInfo) => {
    await update(data, {
      onSuccess: ({ data: pointInfo, message }) => {
        notification.success(message);
        navigate(ROUTES.DASHBOARD.UTILITY.POINT_INFO_EDIT_COMPLETE, {
          state: {
            pointInfo,
          },
        });
      },
    });
  };

  const handleSubmit = async (data: PointInfo) => {
    if (params.pid) {
      await handleUpdate(data);
    } else {
      await handleCreate(data);
    }
  };

  if (params.pid && isLoading && !pointInfoDetail) {
    return <APageLoading />;
  }
  return (
    <OPointInfoEditForm
      pointInfo={pointInfoDetail}
      onSubmit={handleSubmit}
      isLoading={isMutating}
    />
  );
}
