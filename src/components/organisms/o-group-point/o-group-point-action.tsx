import React from "react";
import { useTranslation } from "react-i18next";

import type { GroupMasterResponse, PointGroupInfoResponse } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton, AButtonCreate } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select/a-select";

interface OPointGroupToolbarActionsProps {
  table: Table<PointGroupInfoResponse>;
  onClickCreate?: () => void;
  canCreate?: boolean;
  onSearch?: (groupId: number | undefined) => void;
  onChange?: (groupId: number | undefined) => void;
  mainGroups?: GroupMasterResponse[];
  canView: boolean;
}
export const OPointGroupToolbarActions = ({
  table: _table,
  onClickCreate,
  canCreate,
  onSearch,
  onChange,
  mainGroups = [],
  canView,
}: OPointGroupToolbarActionsProps) => {
  const { t } = useTranslation("point-group");

  /** Map main groups from API to select options */
  const groupOptions = React.useMemo(
    () =>
      mainGroups.map((group) => ({
        label: group.name,
        value: String(group.id),
      })),
    [mainGroups],
  );

  const [draftGroupId, setDraftGroupId] = React.useState<string | undefined>(undefined);

  return (
    <div className="flex items-center justify-between mb-4">
      {canView && (
        <div className="flex items-center gap-2">
          <ASelect
            id="groupId"
            options={groupOptions}
            placeholder={t("fields.placeholderSearch")}
            value={draftGroupId}
            onChange={(value) => {
              setDraftGroupId(value);
              if (!value) {
                onChange?.(undefined);
              }
            }}
            classNames={{
              wrapper: "lg:w-[350px] w-[230px]",
            }}
            size={"lg"}
            clearable
          />

          <AButton
            onClick={() => {
              const groupId = draftGroupId ? Number(draftGroupId) : undefined;
              onSearch?.(groupId);
            }}
          >
            {t("search")}
          </AButton>
        </div>
      )}

      {canCreate && <AButtonCreate onClick={onClickCreate} />}
    </div>
  );
};
