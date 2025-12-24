import { SearchIcon } from "lucide-react";
import React from "react";

import type { MInputSearchProps } from "./m-input-search.types";

import { AButton } from "@/components/atoms/a-button";
import { AInputGroup } from "@/components/atoms/a-input-group/a-input-group";
import { ButtonGroup } from "@/components/ui/button-group";

export const MInputSearch = React.forwardRef<HTMLInputElement, MInputSearchProps>(
  ({ onSearch, value, defaultValue, ...props }, ref) => {
    const handleSearch = () => {
      onSearch?.(value ?? defaultValue);
    };

    return (
      <ButtonGroup>
        <ButtonGroup>
          <AInputGroup
            {...props}
            ref={ref}
            value={value}
            startAddon={<SearchIcon aria-hidden="true" />}
          />
        </ButtonGroup>
        <ButtonGroup>
          <AButton type="button" onClick={handleSearch}>
            検索
          </AButton>
        </ButtonGroup>
      </ButtonGroup>
    );
  },
);

MInputSearch.displayName = "MInputSearch";
