import { z } from "zod";

import type { TFunction } from "i18next";

/**
 * Prohibited characters regex for username validation
 * Characters: [<>&"'\\~/\[\]:;|=,+*?￣～∥￠￡￢－＼①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ㍉㌔㌢㍍㌘㌧㌃㌶㍑㍗㌍㌦㌣㌫㍊㌻㎜㎝㎞㎎㎏㏄㎡㍻〝〟№㏍℡㊤㊥㊦㊧㊨㈱㈲㈹㍾㍽㍼≒≡∫∮∑√⊥∠∟⊿∵∩∪]
 */
const PROHIBITED_CHARS_REGEX =
  /[<>&"'\\~/[\]:;|=,+*?￣～∥￠￡￢－＼①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ㍉㌔㌢㍍㌘㌧㌃㌶㍑㍗㌍㌦㌣㌫㍊㌻㎜㎝㎞㎎㎏㏄㎡㍻〝〟№㏍℡㊤㊥㊦㊧㊨㈱㈲㈹㍾㍽㍼≒≡∫∮∑√⊥∠∟⊿∵∩∪]/;

/**
 * Email alarm config validation schema
 */
const emailAlarmConfigSchema = () =>
  z.object({
    email: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    daysOfWeek: z.array(z.number().min(0).max(6)),
  });

/**
 * Account settings form schema for all tabs
 */
export const accountSettingsSchema = (t: TFunction) =>
  z.object({
    // Basic Info Tab
    username: z
      .string()
      .min(1, { message: t("validation.usernameRequired", { ns: "account" }) })
      .max(24, { message: t("validation.usernameMaxLength", { ns: "account" }) })
      .refine((val) => !PROHIBITED_CHARS_REGEX.test(val), {
        message: t("validation.usernameInvalidChars", { ns: "account" }),
      }),
    menuItemId: z.coerce.number(),

    // Alarm Settings Tab
    popupEnabled: z.boolean(),
    emailConfigs: z.array(emailAlarmConfigSchema()),
  });

export type AccountSettingsFormData = z.infer<ReturnType<typeof accountSettingsSchema>>;
