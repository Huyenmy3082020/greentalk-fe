import z from "zod";

export const zNumberFromInput = ({
  requiredMessage,
  typeMessage,
  min,
  max,
  minMessage,
  maxMessage,
  intMessage,
}: {
  requiredMessage?: string;
  typeMessage?: string;
  min?: number;
  max?: number;
  minMessage?: string;
  maxMessage?: string;
  intMessage?: string;
}) =>
  z.coerce
    .string()
    .trim()
    .min(1, { message: requiredMessage })
    .refine((v) => !Number.isNaN(Number(v)), {
      message: typeMessage,
    })
    .transform((v) => Number(v))
    .refine((v) => Number.isInteger(v), {
      message: intMessage,
    })
    .refine((v) => (min !== undefined ? v >= min : true), {
      message: minMessage,
    })
    .refine((v) => (max !== undefined ? v <= max : true), {
      message: maxMessage,
    })
    .transform((v) => String(v));
