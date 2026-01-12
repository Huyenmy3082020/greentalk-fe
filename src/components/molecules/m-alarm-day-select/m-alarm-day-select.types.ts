export type MAlarmDaySelectOption = {
  value: string;
  label: string;
};

export type MAlarmDaySelectProps = {
  label: string;
  options: MAlarmDaySelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
};
