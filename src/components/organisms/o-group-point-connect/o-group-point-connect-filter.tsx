import React, { useMemo, type Dispatch, type SetStateAction } from "react";
import { useTranslation } from "react-i18next";

import type { PointRegisterListFilter, PointRegisterListParams } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { AInput } from "@/components/atoms/a-input";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { usePointGroupDataTypeListQuery } from "@/services/hooks";

export const OGroupPointConnectFilter = ({
  setFilter,
}: {
  setFilter: Dispatch<SetStateAction<PointRegisterListParams>>;
}) => {
  const { t } = useTranslation("point-group");
  const { data: DataTypeList } = usePointGroupDataTypeListQuery();

  const formatDataTypeList = useMemo(() => {
    if (DataTypeList)
      return (
        DataTypeList.map((item) => {
          return {
            label: item.dataTypeName,
            value: String(item.dataTypeNumber),
          };
        }) || []
      );
  }, [DataTypeList]);

  const [valueFilter, setValueFilter] = React.useState<PointRegisterListFilter>({
    dataTypeNumber: undefined,
    pointName: "",
  });

  const handleFilter = () => {
    setFilter((prev) => {
      return {
        ...prev,
        ...valueFilter,
      };
    });
  };
  return (
    <div className="flex justify-between items-end gap-4">
      {/* Point type */}
      <div className="flex-1 grid grid-cols-2 gap-4">
        <AInput
          id="type"
          label={t("groupConnect.label.pointName")}
          value={valueFilter.pointName ?? ""}
          onChange={(e) =>
            setValueFilter((prev) => ({
              ...prev,
              pointName: e.target.value || undefined,
            }))
          }
          onClear={() =>
            setValueFilter((prev) => ({
              ...prev,
              pointName: undefined,
            }))
          }
          clearable
          placeholder={t("groupConnect.label.pointName")}
        />
        {/* Unit */}
        <ASelect
          id="unit"
          label={t("groupConnect.label.dataType")}
          clearable
          options={formatDataTypeList}
          value={valueFilter.dataTypeNumber}
          onChange={(value) => {
            setValueFilter({
              ...valueFilter,
              dataTypeNumber: value ? +value : undefined,
            });
          }}
          placeholder={t("groupConnect.label.dataType")}
        />
      </div>

      {/* Search button */}
      <AButton size={"lg"} onClick={handleFilter} className=" px-5">
        {t("common:button.search")}
      </AButton>
    </div>
  );
};
