import { type ODStatus, type CautionLevel, type DemandPointSelect } from "@/types";

export const getFavoritePoints = (points?: DemandPointSelect[]) => {
  if (!points) return [];
  return points.filter((point) => point.isFavorite);
};

const getCautionStyleMap = (caution: CautionLevel) => {
  if (caution === 0) {
    return {
      background: "bg-blue-500",
      backgroundMessage: "bg-blue-50",
      border: "border-blue-500",
      color: "text-blue-500",
    };
  } else if (caution === 5) {
    return {
      background: "bg-red-500",
      backgroundMessage: "bg-red-50",
      border: "border-red-500",
      color: "text-red-500",
    };
  } else if (caution === 10) {
    return {
      background: "bg-gray-500",
      backgroundMessage: "bg-gray-50",
      border: "border-gray-500",
      color: "text-gray-500",
    };
  } else {
    return {
      background: "bg-yellow-500",
      backgroundMessage: "bg-yellow-50",
      border: "border-yellow-500",
      color: "text-yellow-500",
    };
  }
};

const getCautionMessage = (caution: CautionLevel) => {
  return {
    0: "cautionMessage.0",
    1: "cautionMessage.1",
    2: "cautionMessage.2",
    3: "cautionMessage.3",
    4: "cautionMessage.4",
    5: "cautionMessage.5",
    7: "cautionMessage.7",
    10: "cautionMessage.10",
  }[caution];
};

const getCautionTitle = (caution: CautionLevel): string => {
  return {
    0: "cautionTitle.normal",
    1: "cautionTitle.notice",
    2: "cautionTitle.notice",
    3: "cautionTitle.notice",
    4: "cautionTitle.notice",
    5: "cautionTitle.error",
    7: "cautionTitle.notice",
    10: "cautionTitle.notice",
  }[caution];
};

export const getCautionStyle = (caution?: CautionLevel | null): ODStatus => {
  const value = caution ?? 0;
  return {
    caution: value,
    message: getCautionMessage(value),
    title: getCautionTitle(value),
    ...getCautionStyleMap(value),
  };
};
