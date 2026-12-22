import {z} from "zod";
export const createExpenditureSchema = z.object({
    baseId: z.string().trim().uuid(),
    assetId: z.string().trim().uuid(),
    quantity: z.number().int().min(1).max(10000),
    reason: z.string().trim().min(5, "minimum 5 characters required as a reason"),
    expenditureDate: z.coerce.date().optional(),
    referenceNumber: z.string().trim().min(1, "Reference number is required").max(50, "Reference number cannot exceed 50 characters")
})