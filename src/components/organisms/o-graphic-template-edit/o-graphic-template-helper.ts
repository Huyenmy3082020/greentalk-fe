import {
  FIELD_SUFFIX,
  type ImageKeyTemplateEdit,
  type ImageTemplateFieldKeys,
  type UrlKeyTemplateEdit,
} from "./o-graphic-template-edit-schema";

export const convertImageFieldToApi = <T extends ImageTemplateFieldKeys>(
  key: T,
  value: {
    [K in ImageKeyTemplateEdit<T>]?: File;
  } & {
    [K in UrlKeyTemplateEdit<T>]?: string;
  } & {
    deleted?: boolean;
  },
) => {
  const imageKey = `${key}${FIELD_SUFFIX.image}` as ImageKeyTemplateEdit<T>;
  const urlKey = `${key}${FIELD_SUFFIX.url}` as UrlKeyTemplateEdit<T>;

  const file = value?.[imageKey];
  const url = value?.[urlKey];

  return {
    [imageKey]: file instanceof File ? file : undefined,
    [urlKey]: value?.deleted || file instanceof File ? null : url,
  };
};
export const convertApiToImageField = <T extends ImageTemplateFieldKeys>(
  url: string | null | undefined,
  imageKey: ImageKeyTemplateEdit<T>,
  urlKey: UrlKeyTemplateEdit<T>,
) => {
  return {
    [imageKey]: undefined,
    [urlKey]: url ?? undefined,
    deleted: false,
  } as {
    deleted: boolean;
  } & Partial<Record<ImageKeyTemplateEdit<T>, File>> &
    Partial<Record<UrlKeyTemplateEdit<T>, string>>;
};
