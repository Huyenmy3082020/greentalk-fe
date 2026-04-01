export interface MInfoCardRow {
  label: string;
  value?: string;
}

export interface MInfoCardProps {
  title: string;
  rows: MInfoCardRow[];
  titleClassName?: string;
  labelClassName?: string;
  valueClassName?: string;
  cardClassName?: string;
}
