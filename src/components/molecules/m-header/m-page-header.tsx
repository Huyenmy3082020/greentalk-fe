import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { ABreadcrumb, type ABreadcrumbItem } from "@/components/atoms/a-breadcrumb";
import { H4 } from "@/components/atoms/a-typography";
import { getBreadcrumbs, getRouteTitle } from "@/lib/helpers";
import { usePageHeader } from "@/providers/page-header";

export const MPageHeader = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const { rightContent } = usePageHeader();

  const breadcrumbItems: ABreadcrumbItem[] = getBreadcrumbs(location.pathname, location.search);
  const currentTitle = getRouteTitle(location.pathname, location.search);

  return (
    <div className="space-y-2">
      <ABreadcrumb items={breadcrumbItems} />
      <div className="flex items-center justify-between">
        <H4>{t(currentTitle)}</H4>
        <div>{rightContent}</div>
      </div>
    </div>
  );
};
