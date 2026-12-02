import { z } from "zod";

const isoDateString = z
  .string({ error: "Date is required" })
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Please provide a valid ISO date string",
  });

export const createEventSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required"),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required"),
  date: isoDateString,
  location: z
    .string({ error: "Location is required" })
    .trim()
    .min(1, "Location is required"),
  total_seats: z
    .number({ error: "Total seats must be a number" })
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than 0"),
  price: z
    .number({ error: "Price must be a number" })
    .min(0, "Price must be 0 or greater"),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").optional(),
    description: z
      .string()
      .trim()
      .min(1, "Description cannot be empty")
      .optional(),
    category: z.string().trim().min(1, "Category cannot be empty").optional(),
    date: isoDateString.optional(),
    location: z.string().trim().min(1, "Location cannot be empty").optional(),
    total_seats: z
      .number({ error: "Total seats must be a number" })
      .int("Total seats must be an integer")
      .positive("Total seats must be greater than 0")
      .optional(),
    price: z
      .number({ error: "Price must be a number" })
      .min(0, "Price must be 0 or greater")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one updatable field is required",
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
