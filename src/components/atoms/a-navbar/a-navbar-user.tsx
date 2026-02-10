import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { AAvatar } from "../a-avatar";
import { AButton } from "../a-button";
import { ADropdown, type ADropdownGroup } from "../a-dropdown";

import { ROUTES } from "@/lib/configs";
import { cn } from "@/lib/utils";
import { useAuth } from "@/services/hooks/use-auth";

export const ANavbarUser = () => {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const { logout, isLoggingOut } = useAuth();

  const groups: ADropdownGroup[] = [
    {
      key: "root",
      items: [
        {
          key: "1",
          label: t("header.logout"),
          icon: <LogOutIcon />,
          onSelect: () => {
            logout();
            navigate(ROUTES.AUTH.LOGIN);
          },
          loading: isLoggingOut,
        },
      ],
    },
  ];

  return (
    <ADropdown
      asChild
      groups={groups}
      contentProps={{
        align: "end",
        sideOffset: 10,
        side: "bottom",
        className: "min-w-40",
      }}
    >
      <AButton
        variant="ghost"
        className={cn(
          "p-0",
          "hover:bg-transparent cursor-pointer",
          "focus-visible:border-none focus-visible:ring-0",
        )}
      >
        <AAvatar
          className="ring-2 ring-[#D1D5DB] ring-offset-2 ring-offset-background"
          indicator={
            <div className="size-4 bg-background rounded-full ring-2 ring-[#D1D5DB]">
              <ChevronDownIcon className="size-4" />
            </div>
          }
          classNames={{
            indicator: "-end-2 -bottom-2",
            fallBack: "bg-primary text-primary-foreground",
          }}
        />
      </AButton>
    </ADropdown>
  );
};
