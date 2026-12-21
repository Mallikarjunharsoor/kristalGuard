import {z} from "zod";

export const createAssignmentSchema = z.object({
    baseId : z.string().trim().uuid(),
    assetId: z.string().trim().uuid(),
    quantity: z.number().int().min(1).max(10000),
    assignedTo : z.string().trim().min(2, "minimum 2 characters are needed to assign"),
    purpose: z.string().trim().min(2, "minimum 2 characters are needed"),
    assignmentDate: z.coerce.date().optional(),
    expectedReturnDate: z.coerce.date().optional(),
    referenceNumber: z.string().trim().min(1, "Reference number is required")
}).refine((data) => {
if (!data.expectedReturnDate) return true;

    const assignmentDate = data.assignmentDate || new Date();

    return data.expectedReturnDate >= assignmentDate;
},
{
    message: "Expected return date cannot be earlier than assignment date",
    path: ["expectedReturnDate"]
});

export const returnAssignmentSchema = z.object({
    quantity: z.number().int().min(1, "Return quantity must be at least 1").max(10000)
});