import {z} from 'zod';

export const createAssetSchema = z.object({
    name: z.string().trim().min(2, "Name must contain atleast 2 characters"),
    assetCode: z.string().trim().min(3, "Asset code must contain atleast 3 characters"),
    category: z.string().trim().min(2, "Category must contain atleast 2 characters"),
    description: z.string().trim().optional(),
    unit: z.string().trim().min(1, "unit should contain atleast 1 character"),
})

export const updateAssetSchema = createAssetSchema.partial();