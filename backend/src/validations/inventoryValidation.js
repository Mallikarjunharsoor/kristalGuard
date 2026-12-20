import { z } from 'zod';

export const createInventorySchema = z.object({
    baseId : z.string().uuid(),
    assetId : z.string().uuid(),
    quantityOnHand : z.number().int().min(0),
    quantityAssigned : z.number().int().min(0).default(0)
}).refine(
    (data) => data.quantityAssigned <= data.quantityOnHand,
    {
        message: "Quantity assigned cannot be greater than quantity on hand",
        path: ["quantityAssigned"]
    }
);