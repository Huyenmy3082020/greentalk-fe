import React from "react";
import { useTranslation } from "react-i18next";

import { getOPointListTableColumn } from "./o-point-list-columns";
import { OPointListFilter } from "./o-point-list-filter";
import { OPointListToolbarActions } from "./o-point-list-toolbar-actions";

import type { FilterPoint, PointListPage } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
import { usePermission } from "@/hooks/use-permission";
import { PERMISSIONS } from "@/lib/constants";

type OPointListTableProps = {
  data: PointListPage[];
  isLoading: boolean;
  filter: FilterPoint;
  setFilter: (filter: FilterPoint) => void;
};

export const OPointListTable = ({ data, isLoading, filter, setFilter }: OPointListTableProps) => {
  const { t } = useTranslation("list");
  const canViewIndividual = usePermission(PERMISSIONS.POINT.VIEW_INDIVIDUAL);
  const canViewPointDetail = usePermission(PERMISSIONS.POINT.VIEW_DETAIL);
  // Get columns
  const columns = React.useMemo<ColumnDef<PointListPage>[]>(
    () => getOPointListTableColumn({ t, canViewIndividual, canViewPointDetail }),
    [t, canViewIndividual, canViewPointDetail],
  );

  // State
  const [openFilter, setOpenFilter] = React.useState<boolean>(false);

  /**
   * Sync filter state to URL (nuqs) when user clicks Apply.
   * @param data - Filter values chosen in the filter UI.
   */
  const handleFilter = (data: FilterPoint) => {
    setFilter({
      keyword: data.keyword,
      groupId: data.groupId,
      typeList: data.typeList,
      pointStatus: data.pointStatus,
      alertList: data.alertList,
    });
  };

  /**
   * Reset filter params in URL back to defaults.
   * @param _unused - No params.
   */
  const handleResetFilter = () => {
    setFilter({
      keyword: "",
      groupId: "",
      typeList: [],
      pointStatus: "",
      alertList: [],
    });
  };

  // Table config
  const { table } = useTable<PointListPage>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId) + String(row.pointType),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });

  return (
    <ATable table={table} withPagination={false} isLoading={isLoading}>
      <OPointListToolbarActions
        table={table}
        filter={filter}
        setFilter={setFilter}
        openFilter={openFilter}
        setOpenFilter={setOpenFilter}
      />
      <div className="">
        <OPointListFilter
          filter={filter}
          onFilter={handleFilter}
          onRest={handleResetFilter}
          open={openFilter}
          onOpenChange={setOpenFilter}
        />
      </div>
    </ATable>
  );
};
