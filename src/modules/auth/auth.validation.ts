import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name is required"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .transform((val) => val.toLowerCase()),
  password: z
    .string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters long"),
  role: z
    .enum(["attendee", "organizer"], {
      error: "Role must be either 'attendee' or 'organizer'",
    })
    .optional()
    .default("attendee"),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .email("Please provide a valid email address")
    .transform((val) => val.toLowerCase()),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
