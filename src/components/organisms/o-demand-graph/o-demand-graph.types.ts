export type DemandGraphDuration = 30 | 60;

export interface DemandCycleInfo {
  date: string;
  startTime: string;
  endTime: string;
}

export interface DemandMetrics {
  predictedDemand: number;
  targetDemand: number;
  currentInstant: number;
  targetInstant: number;
}

export interface DemandGraphProps {
  /** Duration in minutes (30 or 60) */
  duration: DemandGraphDuration;
  /** Demand cycle info */
  cycleInfo?: DemandCycleInfo;
  /** Metrics data */
  metrics?: DemandMetrics;
}

export interface DemandGraphControlsProps {
  /** Current time mode */
  timeMode: "current" | "past";
  /** Selected time */
  selectedTime: string;
  /** Time options */
  timeOptions: Array<{ value: string; label: string }>;
  /** On time mode change */
  onTimeModeChange?: (mode: "current" | "past") => void;
  /** On time change */
  onTimeChange?: (time: string) => void;
  /** On display click */
  onDisplayClick?: () => void;
  /** On point select click */
  onPointSelectClick?: () => void;
}

export interface DemandStatusItem {
  type: "normal" | "level1" | "level2" | "level3" | "level4" | "failed";
  width: string;
}

export interface DemandGraphInfoCardsProps {
  duration: DemandGraphDuration;
  cycleInfo?: DemandCycleInfo;
  metrics?: DemandMetrics;
}

export interface DemandGraphStatusStripProps {
  statuses: DemandStatusItem[];
}
