import { ChevronRightIcon } from "lucide-react";
import React from "react";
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
            <React.Fragment key={item.path}>
              <BreadcrumbItem key={item.path}>
                <BreadcrumbPage className="text-gray-400">{t(item.title)}</BreadcrumbPage>
              </BreadcrumbItem>
              {index !== items.length - 1 && <ChevronRightIcon className="size-4 text-gray-400" />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
