import { z } from 'zod';

export const createBaseSchema = z.object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters"),
    code: z.string().trim().min(3, "Code must contain at least 3 characters"),
    location: z.string().trim().min(2, "Location must contain at least 2 characters")
});

export const updateBaseSchema = createBaseSchema.partial();