import { SearchIcon, XIcon } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";

import type { MInputSearchProps } from "./m-input-search.types";

import { AButton } from "@/components/atoms/a-button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

export const MInputSearch = React.forwardRef<HTMLInputElement, MInputSearchProps>(
  ({ onSearch, value, defaultValue, className, ...props }, ref) => {
    const { t } = useTranslation("common");

    const [searchValue, setSearchValue] = React.useState<React.ComponentProps<"input">["value"]>(
      value ?? defaultValue,
    );

    const handleChangeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchValue(e.target.value);
    };
    const handleSearch = () => {
      onSearch?.(searchValue);
    };

    const handleReset = () => {
      setSearchValue("");
      onSearch?.("");
    };

    return (
      <ButtonGroup>
        <ButtonGroup>
          <InputGroup>
            <InputGroupInput
              ref={ref}
              value={searchValue}
              onChange={handleChangeSearch}
              className={cn("transition-all duration-200", className)}
              {...props}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon
              align="inline-end"
              className={cn(
                "transition-all duration-200",
                !searchValue ? "opacity-0" : "opacity-100",
              )}
            >
              <InputGroupButton
                aria-label="Rest"
                size="icon-xs"
                className="cursor-pointer"
                onClick={handleReset}
              >
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </ButtonGroup>
        <ButtonGroup>
          <AButton aria-label="Search" type="button" onClick={handleSearch}>
            {t("button.search")}
          </AButton>
        </ButtonGroup>
      </ButtonGroup>
    );
  },
);

MInputSearch.displayName = "MInputSearch";
