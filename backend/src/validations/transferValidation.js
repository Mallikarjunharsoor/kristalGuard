
import {z} from 'zod';

export const createTransferSchema = z.object({
    sourceBaseId: z.string().trim().uuid(),
    destinationBaseId: z.string().trim().uuid(),
    assetId: z.string().trim().uuid(),
    quantity: z.number().int().min(1).max(10000),
    referenceNumber: z.string().trim().min(1, "Reference number is required"),
    transferDate: z.coerce.date().optional()
}).refine(
    (data) => data.sourceBaseId !== data.destinationBaseId,
    {
        message: "Source and destination bases cannot be the same",
        path: ["destinationBaseId"]
    }
)