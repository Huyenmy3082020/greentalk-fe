import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { ABreadcrumb, type ABreadcrumbItem } from "@/components/atoms/a-breadcrumb";
import { H4 } from "@/components/atoms/a-typography";
import { getBreadcrumbs, getRouteTitle } from "@/lib/helpers";
import { usePageHeader } from "@/providers/page-header";

export const MPageHeader = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const { rightContent, titleAppend } = usePageHeader();

  const breadcrumbItems: ABreadcrumbItem[] = getBreadcrumbs(location.pathname, location.search);
  const currentTitle = getRouteTitle(location.pathname, location.search);

  return (
    <div className="space-y-4">
      <ABreadcrumb items={breadcrumbItems} />
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {titleAppend ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 xl:gap-14 flex-1 min-w-0">
            <H4 className="wrap-break-word">{t(currentTitle)}</H4>
            <div className="shrink-0">{titleAppend}</div>
          </div>
        ) : (
          <H4 className="wrap-break-word flex-1 min-w-0">{t(currentTitle)}</H4>
        )}
        <div className="flex w-full justify-end xl:w-auto xl:justify-end shrink-0">
          {rightContent}
        </div>
      </div>
    </div>
  );
};
