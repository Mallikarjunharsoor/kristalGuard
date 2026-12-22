import { createAssignmentSchema, returnAssignmentSchema } from "../validations/assignmentValidation.js";
import prisma from "../config/prisma.js";
import {z} from "zod";

export const createAssignment = async (req, res)=>{
    const validation = createAssignmentSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try{
        const {baseId, assetId, quantity, assignedTo, purpose, assignmentDate, expectedReturnDate, referenceNumber} = validation.data;
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }

        if (req.user.role !== "ADMIN" && user.baseId !== baseId) {
            return res.status(403).json({
                success: false,
                message: "You can only create assignments for your assigned base."
            });
        }
        const isBaseExist = await prisma.base.findUnique({
            where: {
                id: baseId
            }
        })
        const isAssetExist = await prisma.asset.findUnique({
            where: {
                id: assetId
            }
        })
        if(!isBaseExist){
            return res.status(400).json({
                success: false,
                message: "Base does not exist"
            })
        }
        if(!isAssetExist){
            return res.status(400).json({
                success: false,
                message: "Asset does not exist"
            })
        }
        const assignment = await prisma.$transaction(async (tx) => {
            const baseInventory = await tx.inventory.findUnique({
                where: {
                    baseId_assetId: {
                        baseId,
                        assetId
                    }
                }
            })
        if(!baseInventory){
            throw new Error("Base inventory not found");
        }
        const unAssignedQuantity = baseInventory.quantityOnHand - baseInventory.quantityAssigned;
        if (unAssignedQuantity < quantity) {
            throw new Error("Insufficient available stock");
        }
        
        const updateInventory = await tx.inventory.updateMany({
            where: {
                id: baseInventory.id,
                quantityAssigned: baseInventory.quantityAssigned,
                quantityOnHand: {
                    gte: quantity + baseInventory.quantityAssigned
                }
            },
            data: {
                quantityAssigned: {
                    increment: quantity
                }
            }
        });

if (updateInventory.count === 0) {
    throw new Error("Insufficient available stock");
}
        const userId = req.user.userId;
        const newAssignment = await tx.assignment.create({
            data: {
                baseId: baseId,
                assetId: assetId,
                quantity: quantity,
                referenceNumber: referenceNumber,
                assignedTo: assignedTo,
                assignmentDate: assignmentDate ?? new Date(),
                purpose: purpose,
                expectedReturnDate,
                assignedById: userId
            }
        })
        await tx.stockMovement.create({
            data: {
                baseId,
                assetId,
                movementType: "ASSIGNMENT",
                quantity,
                referenceId: newAssignment.id,
                recordedById: userId,
                notes: `Assets assigned to ${assignedTo}`,
                occurredAt: newAssignment.assignmentDate
            }
        });
        return newAssignment;
    });
    return res.status(201).json({
        success: true,
        message: "Assignment done",
        assignment
    })
    } catch(error){
        console.error(error);
        if(error.code == "P2002"){
            return res.status(409).json({
                status:false,
                message: "This reference is already present"
            })
        }
        if(error.message === "Base inventory not found"){
            return res.status(404).json({
                status: false,
                message: error.message
            })
        }
        if(error.message === "Insufficient available stock"){
            return res.status(400).json({
                status: false,
                message: error.message
            })
        }
        return res.status(500).json({
            status: false,
            message: "Error assigning the assets"
        })
    }
}

export const getAllAssignments = async(req, res)=>{
    try{
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }
        const whereCondition = req.user.role === "ADMIN" ? {} : { baseId: user.baseId };
        const assignments = await prisma.assignment.findMany({
            where: whereCondition,
            include: {
                base: true,
                asset: true,
                assignedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })
        return res.status(200).json({
            success: true,
            message: "Assignments retrived successfully.",
            assignments
        })
    } catch(error){
        return res.status(500).json({
            success: false,
            message: "Error retriviing assignments"
        })
    }
}

export const getAssignmentById = async(req, res)=>{
    const {id} = req.params;
    const validation = z.string().uuid().safeParse(id);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }
        const whereCondition = req.user.role === "ADMIN" ? { id: validation.data } : {id: validation.data, baseId: user.baseId};
        const assignment = await prisma.assignment.findUnique({
            where: whereCondition,
            include: {
                base: true,
                asset: true,
                assignedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })
        if(!assignment){
            return res.status(404).json({
                success: false,
                message: "No Assignment found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Assignment retrieved successfully.",
            assignment
        })
    } catch(error){
        console.log(error);
         return res.status(500).json({
            success: false,
            message: "Error retrievieng assignment"
        })
    }
}

export const returnAssignment = async (req, res) => {
    const validation = returnAssignmentSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            status: false,
            message: validation.error.issues
        })
    }
    const {id} = req.params;
    const idValidation = z.string().uuid().safeParse(id);
    if(!idValidation.success){
        return res.status(400).json({
            success:false,
            message: idValidation.error.issues
        })
    }
try{
    const {quantity} = validation.data;
    const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
    if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }
    const result = await prisma.$transaction(
    async (tx) => {

        const returnAssignment = await tx.assignment.findUnique({
            where: {
                id: idValidation.data
            }
        });
        if (!returnAssignment) {
            throw new Error("The Assignment does not exist.");
        }

        if (req.user.role !== "ADMIN" && returnAssignment.baseId !== user.baseId) {
            throw new Error("You cannot return assignments from another base.");
        }
        const baseInventory = await tx.inventory.findUnique({
            where: {
                baseId_assetId: {
                    baseId: returnAssignment.baseId,
                    assetId: returnAssignment.assetId
                }
            }
        })
        if(!baseInventory){
            throw new Error("Base inventory does not exist.");
        }

    const outstandingQuantity =
        returnAssignment.quantity - returnAssignment.quantityReturned;

    if (quantity > outstandingQuantity) {
        throw new Error("You cant return more than the assigned quantity of stocks.");
    }

    const inventoryUpdate = await tx.inventory.updateMany({
        where: {
            id: baseInventory.id,
            quantityAssigned: {
                gte: quantity
            }
        },
        data: {
            quantityAssigned: {
                decrement: quantity
            }
        }
        });

        if (inventoryUpdate.count === 0) {
            throw new Error("Insufficient assigned inventory");
        }

        const newReturnedQuantity =
            returnAssignment.quantityReturned + quantity;

        let status = "PARTIALLY_RETURNED";

        if (newReturnedQuantity === returnAssignment.quantity) {
            status = "RETURNED";
        }

        const assignmentUpdate = await tx.assignment.updateMany({
            where: {
                id: returnAssignment.id,
                quantityReturned: returnAssignment.quantityReturned,
                quantity: {
                    gte: newReturnedQuantity
                }
            },
            data: {
                quantityReturned: {
                    increment: quantity
                },
                status
            }
        });

        if (assignmentUpdate.count === 0) {
            throw new Error("Assignment was modified by another request. Please retry.");
        }
        const updatedAssignment = await tx.assignment.findUnique({
            where: {
                id: returnAssignment.id
            }
        });

        await tx.stockMovement.create({
            data: {
                baseId: returnAssignment.baseId,
                assetId: returnAssignment.assetId,
                movementType: "RETURN",
                quantity,
                referenceId: returnAssignment.id,
                recordedById: req.user.userId,
                notes: `Returned ${quantity} assets from assignment ${returnAssignment.referenceNumber}`,
                occurredAt: new Date()
            }
        });

        return updatedAssignment;

    },
    {
        isolationLevel: "Serializable"
    }
);
    return res.status(200).json({
        success: true,
        message: "Assets returned successfully",
        assignment: result
    });


    } catch(error){
        console.log(error);
        if (error.message === "You cannot return assignments from another base.") {
            return res.status(403).json({
                success: false,
                message: error.message
            });
        }
        if(error.message === "Assignment was modified by another request. Please retry."){
            return res.status(409).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "Insufficient assigned inventory"){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "You cant return more than the assigned quantity of stocks."){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "The Assignment does not exist."){
            return res.status(404).json({
                success: false,
                message: error.message
            })
        }
        if (error.code === "P2034") {
            return res.status(409).json({
                success: false,
                message: "A concurrent database operation occurred. Please retry."
            });
        }
        if(error.message === "Base inventory does not exist."){
            return res.status(404).json({
                success: false,
                message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            message: "Unexpected server error"
        })
    }
};