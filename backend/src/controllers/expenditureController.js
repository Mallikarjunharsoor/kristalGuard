import { createExpenditureSchema } from "../validations/expenditureValidation.js";
import prisma from "../config/prisma.js";
import { z } from "zod";


export const createExpenditure = async (req, res)=> {
    const validation = createExpenditureSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try{
        const { baseId, assetId, quantity, reason, expenditureDate, referenceNumber } = validation.data;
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
        message: "You can only record expenditures for your assigned base."
    });
}
        const expenditure = await prisma.$transaction( async (tx)=>{
            const isBaseExist = await tx.base.findUnique({
            where: {
                id : baseId
            }
        })
        if(!isBaseExist){
            throw new Error("Base does not exist.");
        }
        const isAssetExist = await tx.asset.findUnique({
            where: {
                id: assetId
            }
        })
        if(!isAssetExist){
            throw new Error("Asset does not exist.");
        }
        const isExpenditureExist = await tx.expenditure.findUnique({
            where: {
                referenceNumber : referenceNumber
            }
        })
        if(isExpenditureExist){
            throw new Error("The expenditure already exist");
        }
        const baseInventory = await tx.inventory.findUnique({
            where: {
                baseId_assetId: {
                    baseId: baseId,
                    assetId: assetId
                }
            }
        })
        if(!baseInventory){
            throw new Error("Inventory does not exist from this base.");
        }

        const availableStock = baseInventory.quantityOnHand - baseInventory.quantityAssigned;
        if(quantity > availableStock){
            throw new Error("The base does not have suffisent quantity of stock");
        }
        const inventoryUpdate = await tx.inventory.updateMany({
           where: {
                id: baseInventory.id,
                quantityOnHand: {
                    gte: quantity + baseInventory.quantityAssigned
                }
            },
            data: {
                quantityOnHand: {
                    decrement: quantity
                }
            }
        })
        if (inventoryUpdate.count === 0) {
            throw new Error("Insufficient available stock.");
        }

        const newExpenditure = await tx.expenditure.create({
            data: {
                baseId: baseId,
                assetId: assetId,
                quantity: quantity,
                reason: reason,
                expenditureDate: expenditureDate,
                referenceNumber: referenceNumber,
                recordedById: req.user.userId
            }
        })
        await tx.stockMovement.create({
            data: {
                baseId,
                assetId,
                movementType: "EXPENDITURE",
                quantity,
                referenceId: newExpenditure.id,
                recordedById: req.user.userId,
                notes: reason,
                occurredAt: newExpenditure.expenditureDate
            }
        });
        return newExpenditure;
        }, {
            isolationLevel: "Serializable"
        })
        return res.status(201).json({
            success: true,
            message: "Expenditure created successfully.",
            expenditure
        })
    } catch(error){
        console.log(error);
        if(error.code === "P2002"){
            return res.status(409).json({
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
        if(error.message === "Base does not exist."){
            return res.status(404).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "The expenditure already exist"){
            return res.status(409).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "Asset does not exist."){
            return res.status(404).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "Inventory does not exist from this base."){
            return res.status(404).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "The base does not have suffisent quantity of stock"){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "Insufficient available stock."){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            message: "error creating the Expenditure."
        })
    }
}

export const getAllExpenditures = async(req, res)=>{
    try{
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });

        if(!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if(req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }
        const whereCondition = req.user.role === "ADMIN" ? {} : { baseId: user.baseId };
        const expenditures = await prisma.expenditure.findMany({
            where: whereCondition,
            include: {
                base: true,
                asset: true,
                recordedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });
        return res.status(200).json({
            success: true,
            message: "Expenditures retrived successfully",
            expenditures
        })
    } catch(error){
        return res.status(500).json({
            success: false,
            message: "Error retriving Expenditures"
        })
    }
}

export const getExpenditureById = async(req, res)=>{
    const {id} = req.params;
    const validation = z.string().uuid().safeParse(id);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues 
        })
    }
    try{
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if(!user) {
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
        const expenditure = await prisma.expenditure.findUnique({
            where: whereCondition,
            include: {
                base: true,
                asset: true,
                recordedBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        })
        if(!expenditure){
            return res.status(404).json({
                success: false,
                message: "No expenditure record found."
            });
        }
        return res.status(200).json({
            success: true,
            message: "Expenditure retrieved successfully.",
            expenditure
        })
    } catch(error){
        return res.status(500).json({
            success: false,
            message: "Error retrieving Expenditure."
        })
    }
}