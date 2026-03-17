import {
  OSurveillanceTermInfo,
  OSurveillanceTermProvider,
} from "@/components/organisms/o-surveillance-term-info";

export default function SurveillanceTermInfoPage() {
  return (
    <OSurveillanceTermProvider>
      <OSurveillanceTermInfo />
    </OSurveillanceTermProvider>
  );
}
