import { PlusIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { PointGroupList } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";

const POINT_TYPE_OPTIONS = [
  { label: "Analog", value: "ANALOG" },
  { label: "Digital", value: "DIGITAL" },
  { label: "Counter", value: "COUNTER" },
  { label: "Status", value: "STATUS" },
];

interface OPointGroupToolbarActionsProps {
  table: Table<PointGroupList>;
  onClickCreate?: () => void;
  onApply?: () => void;
}
export const OPointGroupToolbarActions = ({
  table,
  onClickCreate,
  onApply,
}: OPointGroupToolbarActionsProps) => {
  const { t } = useTranslation("point-group");
  const column = table.getColumn("groupKind");

  const [draftGroupKind, setDraftGroupKind] = React.useState<string | undefined>(
    column?.getFilterValue() as string | undefined,
  );

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <ASelect
          id="groupKind"
          options={POINT_TYPE_OPTIONS}
          placeholder={t("pointGroup")}
          value={draftGroupKind}
          onChange={(value) => setDraftGroupKind(value)}
          size={"lg"}
        />

        <AButton
          onClick={() => {
            column?.setFilterValue(draftGroupKind);
            onApply?.();
          }}
        >
          {t("search")}
        </AButton>
      </div>

      <AButton iconLeft={<PlusIcon />} onClick={onClickCreate}>
        {t("newRegistration")}
      </AButton>
    </div>
  );
};
