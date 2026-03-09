import React from "react";
import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { PointGroup } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { ButtonText } from "@/components/atoms/a-typography";

interface ODemandDataReportSearchProps {
  pointGroups: PointGroup[];
  selectedGroupId: string;
  onGroupChange: (groupId: string) => void;
  onSearch: () => void;
}

/**
 * Group search bar for demand data report page.
 * @param pointGroups - Available point groups
 * @param selectedGroupId - Currently selected group ID
 * @param onGroupChange - Callback when group selection changes
 * @param onSearch - Callback when search button is clicked
 */
export const ODemandDataReportSearch = ({
  pointGroups,
  selectedGroupId,
  onGroupChange,
  onSearch,
}: ODemandDataReportSearchProps) => {
  const { t } = useTranslation("demand-data-report");
  const { t: tCommon } = useTranslation("common");

  const groupOptions = React.useMemo<ASelectOption[]>(
    () =>
      pointGroups.map((group) => ({
        value: String(group.id),
        label: group.name,
      })),
    [pointGroups],
  );

  return (
    <div className="flex items-end gap-2">
      <ASelect
        id="group-select"
        name="groupId"
        placeholder={t("selectGroup")}
        options={groupOptions}
        value={selectedGroupId}
        onChange={onGroupChange}
        classNames={{
          wrapper: "w-fit",
        }}
        className="w-[300px]"
        size={"md"}
        clearable
      />
      <AButton className="h-full" onClick={onSearch}>
        <ButtonText>{tCommon("button.search")}</ButtonText>
      </AButton>
    </div>
  );
};
