import { OSurveillanceTermBasicPopup } from "./o-surveillance-term-basic-popup";
import { useSurveillanceTermData } from "./use-surveillance-term-data";

export const OSurveillanceTermInfo = () => {
  const { openBasicPopup, setOpenBasicPopup } = useSurveillanceTermData();
  return (
    <div>
      <OSurveillanceTermBasicPopup open={openBasicPopup} onOpenChange={setOpenBasicPopup} />
    </div>
  );
};
