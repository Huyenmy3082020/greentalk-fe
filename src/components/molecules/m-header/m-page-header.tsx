import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { ABreadcrumb, type ABreadcrumbItem } from "@/components/atoms/a-breadcrumb";
import { H2 } from "@/components/atoms/a-typography";
import { getBreadcrumbs } from "@/lib/helpers";

export const MPageHeader = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const breadcrumbItems: ABreadcrumbItem[] = getBreadcrumbs(location.pathname);
  console.log("breadcrumbItems", breadcrumbItems);

  const currentTitle = breadcrumbItems.at(-1)?.title;
  return (
    <div>
      <ABreadcrumb items={breadcrumbItems} />
      <H2 className="leading-9 text-[34px] font-bold">{t(currentTitle ?? "")}</H2>
    </div>
  );
};
