import { type MInfoCardRow, MInfoCard } from "@/components/molecules/m-info-card";

// import {  } from "@/components/molecules/m-info-card";

interface OPointControlDetailInfoProps {
  rows: MInfoCardRow[];
  title: string;
}

/**
 * Description: Section 1 — Control Point Information card.
 * Displays point ID, name, device, and measurement type.
 * Delegates rendering to the reusable MInfoCard molecule.
 * @param {OPointControlDetailInfoProps} props - Component props containing point info data.
 * @returns {JSX.Element} - The rendered control point information card.
 */
export const OPointControlDetailInfo = ({ rows, title }: OPointControlDetailInfoProps) => {
  return <MInfoCard title={title} rows={rows} />;
};
