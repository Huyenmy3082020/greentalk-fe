import { useTranslation } from "react-i18next";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { LANGUAGES } from "@/lib/configs";

export const MSelectLanguage = () => {
  const { i18n } = useTranslation();

  const languageOptions: ASelectOption[] = Object.entries(LANGUAGES).map(
    ([value, { label, icon }]) => {
      const Icon = icon;
      return {
        value,
        label,
        icon: <Icon className="text-muted-foreground size-6!" />,
      };
    },
  );

  const handleChangeLanguage = (value: string) => {
    i18n.changeLanguage(value);
  };

  const currentLang = i18n.language.split("-")[0];

  return (
    <ASelect
      variant="ghost"
      value={currentLang}
      options={languageOptions}
      defaultValue={i18n.language}
      onChange={handleChangeLanguage}
    />
  );
};
