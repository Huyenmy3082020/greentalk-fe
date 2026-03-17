import type { TemplateFormValues } from "./o-graphic-template-edit-schema";
import type { TFunction } from "i18next";

export const defaultTemplateEdit: TemplateFormValues = {
  templateName: "",

  imageSizeMode: "0",
  imageWidth: undefined,
  imageHeight: undefined,
  normal: {
    normalImage: undefined,
    normalUrl: undefined,
    deleted: false,
  },

  minorWarning: {
    minorWarningImage: undefined,
    minorWarningUrl: undefined,
    deleted: false,
  },

  majorWarning: {
    majorWarningImage: undefined,
    majorWarningUrl: undefined,
    deleted: false,
  },

  minorAlarm: {
    minorAlarmImage: undefined,
    minorAlarmUrl: undefined,
    deleted: false,
  },

  majorAlarm: {
    majorAlarmImage: undefined,
    majorAlarmUrl: undefined,
    deleted: false,
  },

  secession: {
    secessionImage: undefined,
    secessionUrl: undefined,
    deleted: false,
  },

  lock: {
    lockImage: undefined,
    lockUrl: undefined,
    deleted: false,
  },

  error: {
    errorImage: undefined,
    errorUrl: undefined,
    deleted: false,
  },

  start: {
    startImage: undefined,
    startUrl: undefined,
    deleted: false,
  },

  on: {
    onImage: undefined,
    onUrl: undefined,
    deleted: false,
  },

  off: {
    offImage: undefined,
    offUrl: undefined,
    deleted: false,
  },
};

export const imageSizeModeOptions = (t: TFunction) => [
  {
    label: t("templateEdit.doNotSpecify"),
    value: "0",
    id: "0",
  },
  {
    label: t("templateEdit.specify"),
    value: "1",
    id: "1",
  },
];
