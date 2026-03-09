import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ASelect } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";

interface OControlSettingsFilterProps {
  group: string;
  pointType: string;
  unit: string;
  onGroupChange: (value: string) => void;
  onPointTypeChange: (value: string) => void;
  onUnitChange: (value: string) => void;
  onSearch: () => void;
}

const GROUP_OPTIONS = [
  { label: "サブグループテスト用2", value: "sub-group-test-2" },
  { label: "サブグループテスト用1", value: "sub-group-test-1" },
];

const POINT_TYPE_OPTIONS = [
  { label: "Do", value: "Do" },
  { label: "Pi", value: "Pi" },
  { label: "Ai", value: "Ai" },
  { label: "Ai Enum", value: "Ai Enum" },
];

const UNIT_OPTIONS = [
  { label: "kW", value: "kW" },
  { label: "V", value: "V" },
  { label: "A", value: "A" },
];

/**
 * Description: Section 1 — Filter form for selecting control point info.
 * Contains 3 ASelect inputs (group, pointType, unit) + AButton search.
 * @param {OControlSettingsFilterProps} props - Filter state and handlers.
 * @returns {JSX.Element} - The rendered filter section.
 */
export const OControlSettingsFilter = ({
  group,
  pointType,
  unit,
  onGroupChange,
  onPointTypeChange,
  onUnitChange,
  onSearch,
}: OControlSettingsFilterProps) => {
  const { t } = useTranslation("control-settings");

  return (
    <div className="rounded-2xl bg-white p-6">
      <Subtitle1 className="mb-4 text-foreground">{t("section1.title")}</Subtitle1>

      <div className="flex flex-wrap items-end gap-4">
        {/* Group select */}
        <div className="min-w-[100px] w-[20%] flex-1">
          <ASelect
            id="control-settings-group"
            name="group"
            label={t("section1.group")}
            placeholder={t("section1.group")}
            options={GROUP_OPTIONS}
            value={group}
            onChange={onGroupChange}
            classNames={{
              label: "bg-white",
            }}
            clearable
          />
        </div>

        {/* Point Type select */}
        <div className="min-w-[100px] w-[20%] min-h-[54px] flex-1">
          <ASelect
            id="control-settings-point-type"
            name="pointType"
            label={t("section1.pointType")}
            placeholder={t("section1.pointType")}
            options={POINT_TYPE_OPTIONS}
            value={pointType}
            onChange={onPointTypeChange}
            classNames={{
              label: "bg-white",
            }}
            clearable
          />
        </div>

        {/* Unit select */}
        <div className="min-w-[100px] w-[20%] min-h-[54px] flex-1">
          <ASelect
            id="control-settings-unit"
            name="unit"
            label={t("section1.unit")}
            placeholder={t("section1.unit")}
            options={UNIT_OPTIONS}
            value={unit}
            onChange={onUnitChange}
            classNames={{
              label: "bg-white",
            }}
            clearable
          />
        </div>

        {/* Search button */}
        <AButton className="h-[36px] min-w-[100px] w-[6%]" onClick={onSearch}>
          {t("section1.search")}
        </AButton>
      </div>
    </div>
  );
};
