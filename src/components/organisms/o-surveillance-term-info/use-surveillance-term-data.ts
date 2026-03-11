import { useQueryStates } from "nuqs";
import React from "react";

import { searchParams } from "@/lib/configs";

export const useSurveillanceTermData = () => {
  const [params] = useQueryStates(searchParams);
  const [openBasicPopup, setOpenBasicPopup] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (params.pid || params.pgid) return;
    setOpenBasicPopup(false);
  }, [params]);
  return {
    openBasicPopup,
    setOpenBasicPopup,
  };
};
