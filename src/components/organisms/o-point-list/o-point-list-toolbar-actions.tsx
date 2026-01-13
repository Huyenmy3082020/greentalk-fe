import React from "react";

import type { Point } from "@/types";
import type { Table } from "@tanstack/react-table";

import { AButtonFilter } from "@/components/atoms/a-button";

interface Props {
  table: Table<Point>;
  openFilter: boolean;
  setOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
}
export const OPointListToolbarActions = ({ openFilter, setOpenFilter }: Props) => {
  const handleToggleFilter = () => {
    setOpenFilter((prev) => !prev);
  };
  return (
    <>
      <AButtonFilter open={openFilter} onClick={handleToggleFilter} />
    </>
  );
};
