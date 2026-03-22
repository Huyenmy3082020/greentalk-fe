export const getTimeOptions = (graphId: number, t: any) => {
  switch (graphId) {
    case 3:
      return [
        { label: t("graphic.timeOptions.now"), value: "0" },
        { label: t("graphic.timeOptions.day1"), value: "1" },
        { label: t("graphic.timeOptions.week1"), value: "2" },
        { label: t("graphic.timeOptions.month1"), value: "3" },
        { label: t("graphic.timeOptions.month3"), value: "4" },
        { label: t("graphic.timeOptions.halfYear"), value: "5" },
        { label: t("graphic.timeOptions.year1"), value: "6" },
      ];

    case 4:
      return [
        { label: t("graphic.timeOptions.now"), value: "0" },
        { label: t("graphic.timeOptions.month1"), value: "1" },
        { label: t("graphic.timeOptions.month3"), value: "2" },
        { label: t("graphic.timeOptions.halfYear"), value: "3" },
        { label: t("graphic.timeOptions.year1"), value: "4" },
        { label: t("graphic.timeOptions.year2"), value: "5" },
      ];

    case 5:
      return [
        { label: t("graphic.timeOptions.now"), value: "0" },
        { label: t("graphic.timeOptions.year1"), value: "1" },
        { label: t("graphic.timeOptions.year2"), value: "2" },
        { label: t("graphic.timeOptions.year3"), value: "3" },
        { label: t("graphic.timeOptions.year4"), value: "4" },
        { label: t("graphic.timeOptions.year5"), value: "5" },
      ];

    default:
      return [{ label: t("graphic.timeOptions.now"), value: "0" }];
  }
};
export const preventInvalidNumberInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (["e", "E", "+", "-", "."].includes(e.key)) {
    e.preventDefault();
  }
};
export const getDefaultHeightByFontSize = (fontSize: string | number) => {
  return String(Number(fontSize));
};
