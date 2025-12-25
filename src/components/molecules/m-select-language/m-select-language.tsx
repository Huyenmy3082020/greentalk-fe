import { useTranslation } from "react-i18next";

import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { LANGUAGES } from "@/lib/configs/languages";

export const MSelectLanguage = () => {
  const { i18n } = useTranslation();

  const languageOptions: ASelectOption[] = LANGUAGES.map((lang) => {
    const Icon = lang.icon;
    return {
      ...lang,
      icon: <Icon className="text-muted-foreground size-6" />,
    };
  });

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
      className="[&_svg]:size-6!"
    />
  );
};
