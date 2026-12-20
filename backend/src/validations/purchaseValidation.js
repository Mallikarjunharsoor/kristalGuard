import {z} from 'zod';

export const createPurchaseSchema = z.object({
    baseId: z.string().uuid(),
    assetId: z.string().uuid(),
    quantity: z.number().int().min(1, "Quantity must be at least 1").max(10000, "Quantity cannot exceed 10,000"),
    unitCost: z.number().positive("Unit cost must be a positive number").refine(
        value => Number.isFinite(value * 100) && Number.isInteger(value * 100),
        "Unit cost can have at most 2 decimal places"),
    supplier: z.string().trim().min(2, "Supplier name must contain at least 2 characters"),
    purchaseDate: z.coerce.date(),
    referenceNumber: z.string().trim().min(1, "Reference number must contain at least 1 character"),
})