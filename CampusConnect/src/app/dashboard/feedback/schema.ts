"use client";

import { z } from "zod";

export const feedbackSchema = z.object({
  category: z.string({
    required_error: "Please select a category.",
  }),
  subject: z.string().min(2, {
    message: "Subject must be at least 2 characters.",
  }),
  message: z.string().min(10, {
    message: "Message must be at least 10 characters.",
  }),
});
