import React from "react";
import { useTranslation } from "react-i18next";

import { OPointDetailIndividualPopupPortal } from "../o-point-detail/o-point-detail-individual-popup-portal";

import { getOPointListTableColumn } from "./o-point-list-columns";
import { OPointListFilter } from "./o-point-list-filter";
import { OPointListToolbarActions } from "./o-point-list-toolbar-actions";

import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { usePermission } from "@/hooks/use-permission";
import { PERMISSIONS } from "@/lib/constants";
import { useControlIndividualMutation } from "@/services/hooks";
import { type PointListQueryParams, type PointListPage } from "@/types";

type OPointListTableProps = {
  data: PointListPage[];
  isLoading: boolean;
  filter: PointListQueryParams;
  setFilter: (filter: PointListQueryParams) => void;
};

export const OPointListTable = ({ data, isLoading, filter, setFilter }: OPointListTableProps) => {
  const { t } = useTranslation("list");
  const canViewIndividual = usePermission(PERMISSIONS.POINT.VIEW_INDIVIDUAL);
  const canViewPointDetail = usePermission(PERMISSIONS.POINT.VIEW_DETAIL);
  const [popupInfo, setPopupInfo] = React.useState<{
    pointId: string;
    pointTypeName?: string;
    trigger: number;
  } | null>(null);

  const { mutateAsync } = useControlIndividualMutation();
  const handleOpenIndividual = React.useCallback(
    async (pointId: number) => {
      try {
        const res = await mutateAsync({ pointId });

        if (!res || !res.currentValueId) {
          return;
        }

        setPopupInfo({
          pointId: res.pointId,
          pointTypeName: res.pointTypeName,
          trigger: Date.now(),
        });
      } catch (error) {
        console.error(error);
      }
    },
    [mutateAsync],
  );

  // Get columns
  const columns = React.useMemo<ColumnDef<PointListPage>[]>(
    () =>
      getOPointListTableColumn({ t, canViewIndividual, canViewPointDetail, handleOpenIndividual }),
    [t, canViewIndividual, canViewPointDetail, handleOpenIndividual],
  );

  // State
  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    setFilter({
      ...filter,
      groupId: "",
      typeList: [],
      pointStatus: "",
      alertList: [],
    });
  };
  const [draftFilter, setDraftFilter] = React.useState<PointListQueryParams>(filter);
  React.useEffect(() => {
    setFilter(draftFilter);
  }, [draftFilter, setFilter]);
  // Table config
  const { table } = useTable<PointListPage>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId) + String(row.pointTypeName),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });
  const handleClosePopup = () => {
    setPopupInfo(null);
  };

  return (
    <>
      <ATable table={table} withPagination={false} isLoading={isLoading}>
        <OPointListToolbarActions
          table={table}
          setFilter={setFilter}
          openFilter={openFilter}
          setOpenFilter={setOpenFilter}
          setDraftFilter={setDraftFilter}
          draftFilter={draftFilter}
        />
        <div>
          <OPointListFilter
            onRest={handleResetFilter}
            open={openFilter}
            onOpenChange={setOpenFilter}
            draftFilter={draftFilter}
            setDraftFilter={setDraftFilter}
          />
        </div>
      </ATable>
      {popupInfo && (
        <OPointDetailIndividualPopupPortal
          pointId={popupInfo.pointId}
          type={popupInfo.pointTypeName || ""}
          trigger={popupInfo.trigger}
          onClose={handleClosePopup}
        />
      )}
    </>
  );
};
