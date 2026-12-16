
import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    identifier: z
      .string()
      .trim()
      .min(1, "Email or phone number is required")
      .max(100, "Email or phone number is too long")
      .refine(
        (value) => {
          const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          const isPhone = /^\+?[0-9]{10,15}$/.test(value);

          return isEmail || isPhone;
        },
        "Enter a valid email address or phone number"
      )
      .transform((value) => {
        return value.includes("@") ? value.toLowerCase() : value;
      }),

    password: z
      .string()
      .min(1, "Password is required")
      .max(100, "Password is too long"),
  }),
});
