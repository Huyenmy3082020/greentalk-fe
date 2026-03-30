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
    <div className="space-y-2">
      <ABreadcrumb items={breadcrumbItems} />
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:flex-nowrap">
        {titleAppend ? (
          <div className="flex flex-wrap items-center gap-4 xl:gap-14 lg:flex-nowrap">
            <H4>{t(currentTitle)}</H4>
            {titleAppend}
          </div>
        ) : (
          <H4>{t(currentTitle)}</H4>
        )}
        <div className="flex-1 flex w-full lg:flex-none lg:w-auto text-right lg:justify-end min-w-0 pb-1 lg:pb-0">
          {rightContent}
        </div>
      </div>
    </div>
  );
};
