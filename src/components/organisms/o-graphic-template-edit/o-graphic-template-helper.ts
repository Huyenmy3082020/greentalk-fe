import type {
  ConvertImageFieldParams,
  ImageTemplateFieldKeys,
} from "./o-graphic-template-edit-schema";

export const convertImageFieldToApi = <T extends ImageTemplateFieldKeys>({
  value,
  imageKey,
  urlKey,
}: ConvertImageFieldParams<T>): Record<`${T}Image` | `${T}Url`, string | null> => {
  if (!value) {
    return {
      [imageKey]: null,
      [urlKey]: null,
    } as Record<`${T}Image` | `${T}Url`, string | null>;
  }

  const file = value[imageKey];
  const url = value[urlKey];

  return {
    [imageKey]: file instanceof File ? file.name : null,
    [urlKey]: value.deleted ? null : url,
  } as Record<`${T}Image` | `${T}Url`, string | null>;
};

export const convertApiToImageField = <T extends string>(
  url: string | null | undefined,
  imageKey: T,
  urlKey: T,
) => {
  return {
    [imageKey]: undefined,
    [urlKey]: url ?? undefined,
    deleted: false,
  };
};
