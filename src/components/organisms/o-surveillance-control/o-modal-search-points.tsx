// o-modal-search-points.tsx
import React from "react";
import { useTranslation } from "react-i18next";

import type { AMultiSelectOption } from "@/components/atoms/a-multi-select";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { usePointGroupQuery } from "@/services/hooks";

// ---- Props ----
interface OModalSearchPointsProps {
  selectedGroup: string;
  onGroupChange: (group: string) => void;
  onSearch: () => void;
}

export const OModalSearchPoints = ({
  selectedGroup,
  onGroupChange,
  onSearch,
}: OModalSearchPointsProps) => {
  const { t } = useTranslation("surveillance-control");

  // ---- Group options ----

  const { data: dataGroupOptions } = usePointGroupQuery();

  const groupOptions: AMultiSelectOption[] = React.useMemo(() => {
    return (
      dataGroupOptions?.map((item) => ({
        value: String(item?.id ?? ""),
        label: String(item?.name ?? ""),
      })) ?? []
    );
  }, [dataGroupOptions]);

  return (
    <div className="flex items-end gap-2">
      <ASelect
        placeholder={t("modal.pointGroupTitle")}
        label={t("modal.pointGroupTitle")}
        value={selectedGroup}
        onChange={onGroupChange}
        options={groupOptions}
        clearable
        size="xl"
        classNames={{ wrapper: "max-w-[490px]" }}
      />
      <AButton size="lg" className="min-w-17.5 shrink-0 gap-1" onClick={onSearch}>
        {t("common:button.search")}
      </AButton>
    </div>
  );
};
