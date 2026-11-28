import { z } from "zod";
import { containsSensitivePII } from "@/lib/safety/piiGuard";

export const createRequestSchema = z
  .object({
    title: z.string().min(5, "Title must be at least 5 characters").max(120),
    categoryId: z.string().uuid("Please select a category"),
    description: z.string().min(20, "Please provide clear details (at least 20 characters)").max(1500),
    peopleCount: z.number().int().min(1).max(500),
    district: z.string().min(2, "District is required"),
    serviceArea: z.string().min(2, "Service area is required"),
    requiredBy: z.string().min(1, "Required date is mandatory"),
    urgency: z.enum(["low", "medium", "high", "critical"]),
    requiredSkills: z.array(z.string()).optional(),
    consentAccepted: z.literal(true, {
      error: "You must accept the privacy & accuracy declaration",
    }),
  })
  .refine((data) => !containsSensitivePII(`${data.title} ${data.description}`).hasPII, {
    message: "For your safety, do not include phone numbers or 12-digit ID numbers in public requests.",
    path: ["description"],
  });

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
