import { z } from "zod";
import {
  ExportThemeLayoutSchema,
  ExportThemeNameSchema,
  ThemeFontSchema,
} from "../synced/export.types";
import { OUTLINE_KEY } from "../default-outline";

export enum UserSettingKey {
  DISCLAIMER_TEMPLATE = "DISCLAIMER_TEMPLATE",
  REDACTION = "REDACTION",
  OUTLINE_NAME = "OUTLINE_NAME",
  COLOR_SCHEME = "COLOR_SCHEME",
  PREFERRED_THEME_NAME = "PREFERRED_THEME_NAME",
  PREFERRED_THEME_FONT = "PREFERRED_THEME_FONT",
  PREFERRED_THEME_HEADER_FONT = "PREFERRED_THEME_HEADER_FONT",
  PREFERRED_THEME_LAYOUT = "PREFERRED_THEME_LAYOUT",
  CONTACT_INSTRUCTIONS = "CONTACT_INSTRUCTIONS",
}

export const UserSettingKeySchema = z.nativeEnum(UserSettingKey);

export const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a hex color in the format '#FFFFFF'");

export const UserSettingConfigs = {
  [UserSettingKey.DISCLAIMER_TEMPLATE]: {
    schema: z.string(),
  },
  [UserSettingKey.REDACTION]: {
    schema: z.boolean(),
  },
  [UserSettingKey.OUTLINE_NAME]: {
    schema: z.nativeEnum(OUTLINE_KEY),
  },
  [UserSettingKey.COLOR_SCHEME]: {
    schema: z.object({ primary: hexColor, secondary: hexColor }),
  },
  [UserSettingKey.PREFERRED_THEME_NAME]: {
    schema: ExportThemeNameSchema,
  },
  [UserSettingKey.PREFERRED_THEME_FONT]: {
    schema: ThemeFontSchema,
  },
  [UserSettingKey.PREFERRED_THEME_HEADER_FONT]: {
    schema: ThemeFontSchema,
  },
  [UserSettingKey.CONTACT_INSTRUCTIONS]: {
    schema: z.string(),
  },
  [UserSettingKey.PREFERRED_THEME_LAYOUT]: {
    schema: ExportThemeLayoutSchema,
  },
} as const;

export type UserSettingResult<K extends UserSettingKey> = z.infer<
  (typeof UserSettingConfigs)[K]["schema"]
>;

export const SetUserSettingInputSchema = z.discriminatedUnion("key", [
  z.object({
    key: z.literal(UserSettingKey.DISCLAIMER_TEMPLATE),
    value: UserSettingConfigs[UserSettingKey.DISCLAIMER_TEMPLATE].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.REDACTION),
    value: UserSettingConfigs[UserSettingKey.REDACTION].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.OUTLINE_NAME),
    value: UserSettingConfigs[UserSettingKey.OUTLINE_NAME].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.COLOR_SCHEME),
    value: UserSettingConfigs[UserSettingKey.COLOR_SCHEME].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.PREFERRED_THEME_NAME),
    value: UserSettingConfigs[UserSettingKey.PREFERRED_THEME_NAME].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.PREFERRED_THEME_FONT),
    value: UserSettingConfigs[UserSettingKey.PREFERRED_THEME_FONT].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.PREFERRED_THEME_HEADER_FONT),
    value:
      UserSettingConfigs[UserSettingKey.PREFERRED_THEME_HEADER_FONT].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.CONTACT_INSTRUCTIONS),
    value: UserSettingConfigs[UserSettingKey.CONTACT_INSTRUCTIONS].schema,
  }),
  z.object({
    key: z.literal(UserSettingKey.PREFERRED_THEME_LAYOUT),
    value: UserSettingConfigs[UserSettingKey.PREFERRED_THEME_LAYOUT].schema,
  }),
  // Add more variants for other keys here...
]);
