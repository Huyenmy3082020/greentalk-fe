import { ChevronRightIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ABreadcrumbProps } from "./a-breadcrumb.types";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";

export const ABreadcrumb = ({ items }: ABreadcrumbProps) => {
  const { t } = useTranslation("common");
  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1!">
        {items?.map((item, index) => {
          return (
            <>
              <BreadcrumbItem key={item.path}>
                <BreadcrumbPage className="text-gray-400">{t(item.title)}</BreadcrumbPage>
              </BreadcrumbItem>
              {index !== items.length - 1 && <ChevronRightIcon className="size-4 text-gray-400" />}
            </>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
