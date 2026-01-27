import { ChevronRightIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { ABreadcrumbProps } from "./a-breadcrumb.types";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
export const ABreadcrumb = ({ items }: ABreadcrumbProps) => {
  const { t } = useTranslation("common");

  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1!">
        {items?.map((item, index) => {
          // breadcrumb item first
          const isFirst = index === 0;
          // breadcrumb item last
          const isLast = index === items.length - 1;
          // breadcrumb item middle
          const isClickable = !isFirst && !isLast;
          return (
            <React.Fragment key={item.path}>
              <BreadcrumbItem>
                {isClickable ? (
                  <BreadcrumbLink asChild className="underline">
                    <Link to={item.path} className="text-gray-400 hover:text-gray-700">
                      {t(item.title)}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="text-gray-400">{t(item.title)}</BreadcrumbPage>
                )}
              </BreadcrumbItem>

              {!isLast && <ChevronRightIcon className="size-4 text-gray-400" />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
