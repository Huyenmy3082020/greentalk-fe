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
import { INPUT_CONSTANTS } from "@/lib/constants/input";
import { cn } from "@/lib/utils";

export const MInputSearch = React.forwardRef<HTMLInputElement, MInputSearchProps>(
  (
    {
      onSearch,
      value,
      defaultValue,
      isLoading,
      disabled,
      className,
      maxLength = INPUT_CONSTANTS.DEFAULT_SEARCH_MAX_LENGTH,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation("common");
    const [searchValue, setSearchValue] = React.useState<React.ComponentProps<"input">["value"]>(
      value ?? defaultValue,
    );
    const isComposingRef = React.useRef(false);

    /**
     * Track composition state for IME
     */
    const handleCompositionStart = () => {
      isComposingRef.current = true;
    };

    const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
      isComposingRef.current = false;

      // Enforce maxLength after composition ends
      if (maxLength && e.currentTarget.value.length > maxLength) {
        const truncatedValue = e.currentTarget.value.slice(0, maxLength);
        setSearchValue(truncatedValue);
        e.currentTarget.value = truncatedValue;
      }
    };

    /**
     * Handle change value of search input with maxLength enforcement
     */
    const handleChangeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;

      // If exceeds maxLength and not composing, truncate immediately
      if (maxLength && newValue.length > maxLength) {
        if (!isComposingRef.current) {
          setSearchValue(newValue.slice(0, maxLength));
          return;
        }
        // During composition, allow temporary overflow
        // Will be fixed in compositionend
      }

      setSearchValue(newValue);
    };

    /**
     * Handle click search button
     */
    const handleClickSearch = () => {
      onSearch?.(searchValue?.toString()?.trim());
    };

    /**
     * Handle reset search
     */
    const handleReset = () => {
      setSearchValue("");
      onSearch?.("");
    };

    /**
     * Handle key enter down input to search
     * Support IME composition (Vietnamese, Chinese, Japanese, Korean)
     */
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.nativeEvent.isComposing) {
        e.preventDefault();
        handleClickSearch();
      }
    };

    // Sync controlled value
    React.useEffect(() => {
      if (value !== undefined) {
        setSearchValue(value);
      }
    }, [value]);

    return (
      <ButtonGroup>
        <ButtonGroup>
          <InputGroup className="transition-all hover:border-ring">
            <InputGroupInput
              ref={ref}
              value={searchValue}
              onChange={handleChangeSearch}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              maxLength={maxLength}
              className={cn("max-w-48 @3xl:max-w-56", className)}
              {...props}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupAddon
              align="inline-end"
              className={cn(
                "transition-opacity duration-200",
                !searchValue ? "pointer-events-none opacity-0" : "opacity-100",
              )}
            >
              <InputGroupButton
                aria-label="Reset"
                size="icon-xs"
                className="cursor-pointer"
                onClick={handleReset}
                tabIndex={searchValue ? 0 : -1}
              >
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </ButtonGroup>
        <ButtonGroup>
          <AButton
            aria-label="Search"
            type="button"
            onClick={handleClickSearch}
            loading={isLoading}
            disabled={disabled}
          >
            {t("button.search")}
          </AButton>
        </ButtonGroup>
      </ButtonGroup>
    );
  },
);

MInputSearch.displayName = "MInputSearch";
