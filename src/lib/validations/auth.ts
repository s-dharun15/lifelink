import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    state: z.string().min(2, "State is required"),
    district: z.string().min(2, "District is required"),
    preferredLanguage: z.enum(["en", "ta"]),
        isAdult: z.literal(true, {
      error: "You must confirm you are 18 or older (DPDP compliance)",
    }),
    acceptTerms: z.literal(true, {
      error: "You must accept the Community Guidelines & Privacy Policy",
    }),
      })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

