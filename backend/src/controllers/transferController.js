import { createTransferSchema } from "../validations/transferValidation.js";
import prisma from "../config/prisma.js";
import {z} from "zod";

export const createTransfer = async (req, res)=>{
    const validation = createTransferSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try{
        const {sourceBaseId, destinationBaseId, assetId, quantity, referenceNumber, transferDate } = validation.data;
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            })
        }
        if(req.user.role !== "ADMIN" && !user.baseId){
            return res.status(403).json({
                success: false,
                message: "No base assigned to this user."
            })
        }
        if(req.user.role !== "ADMIN" && user.baseId !== sourceBaseId){
            return res.status(403).json({
                success: false,
                message: "You can only initiate transfers from your assigned base."
            })
        }
        const isSourceBaseExists = await prisma.base.findUnique({where: {id: sourceBaseId}});
        const isDestinationBaseExists = await prisma.base.findUnique({where: {id: destinationBaseId}});
        const isAssetExists = await prisma.asset.findUnique({where: {id: assetId}});
                if(!isSourceBaseExists){
                    return res.status(404).json({
                        success: false,
                        message: "Source base not found"
                    })
                }
                if(!isDestinationBaseExists){
                    return res.status(404).json({
                        success: false,
                        message: "Destination Base not found"
                    })
                }
                if(!isAssetExists){
                    return res.status(404).json({
                        success: false,
                        message: "Asset not found"
                    })
                }
        const isTransferExists = await prisma.transfer.findUnique({
            where: {
                referenceNumber: referenceNumber
            }
        })
        if(isTransferExists){
            return res.status(409).json({
                success: false,
                message: "Transfer data already exists"
            })
        }
        
        const transfer = await prisma.$transaction(async (tx) => {
            const sourceBaseInventory = await tx.inventory.findUnique({
            where: {
                baseId_assetId: {
                baseId: sourceBaseId,
                assetId: assetId
                }
            }
        })
        if(!sourceBaseInventory){
            throw new Error("Source inventory not found");
        }
        const updateSourceInventory = await tx.inventory.updateMany({
            where: {
                id: sourceBaseInventory.id,
                quantityOnHand: {
                    gte: quantity + sourceBaseInventory.quantityAssigned
                }
            },
            data: {
                quantityOnHand: {
                    decrement: quantity
                }
            }
        });
           
        if(updateSourceInventory.count === 0){
            throw new Error("insufficient stock");
        }
        await tx.inventory.upsert({
            where: {
                baseId_assetId: {
                baseId: destinationBaseId,
                assetId: assetId
                }
            },
            create: {
                baseId: destinationBaseId,
                assetId: assetId,
                quantityOnHand: quantity,
                quantityAssigned: 0
            },
            update: {
                quantityOnHand: {
                increment: quantity
                }
            }
        });
        const userId = req.user.userId;
        const newTransfer = await tx.transfer.create({
            data: {
                sourceBaseId : sourceBaseId,
                destinationBaseId : destinationBaseId,
                assetId: assetId,
                quantity: quantity,
                referenceNumber: referenceNumber,
                transferDate: transferDate,
                initiatedById: userId,
                status: "COMPLETED",
            }
        })

        await tx.stockMovement.create({
            data: {
                baseId: sourceBaseId,
                assetId,
                movementType: "TRANSFER_OUT",
                quantity,
                referenceId: newTransfer.id,
                recordedById: userId,
                notes: "Stock transferred to another base",
                occurredAt: newTransfer.transferDate
            }
        });

        await tx.stockMovement.create({
            data: {
                baseId: destinationBaseId,
                assetId,
                movementType: "TRANSFER_IN",
                quantity,
                referenceId: newTransfer.id,
                recordedById: userId,
                notes: "Stock received from another base",
                occurredAt: newTransfer.transferDate
            }
        });
        return newTransfer;
    });
        return res.status(201).json({
            success: true,
            message: `${quantity} of inventory has been transfered to the destination`,
            transfer
        })
    } catch(error){
        if(error.message === "insufficient stock"){
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        if(error.message === "Source inventory not found"){
            return res.status(404).json({
                success: false,
                message: "Source inventory record not found"
            });
        }
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Transfer reference number already exists"
            });
        }
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "error transfering the inventory"
        })
    }
}

export const getAllTransfers = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        });
        if(!user){
            return res.status(401).json({
                success: false,
                message: "UnAuthorized access."
            })
        }
        if(req.user.role !== "ADMIN" && !user.baseId){
            return res.status(403).json({
                success: false,
                message: "You are forbidden to get transfer records."
            })
        }
        const whereCondition = req.user.role === "ADMIN" ? {} : { OR: [{ sourceBaseId: user.baseId },{ destinationBaseId: user.baseId }]};
        const transfers = await prisma.transfer.findMany({
            where: whereCondition,
            include: {
            sourceBase: true,
            destinationBase: true,
            asset: true,
            initiatedBy: {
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
            message: "Transfers info retrieved successfully.",
            transfers
        })
    } catch(error) {
        return res.status(500).json({
            success: false,
            message: "error retriving transfers"
        })
    }
};

export const getTransferById = async (req, res)=>{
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
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are forbidden to access transfer records."
            });
        }
        const whereCondition = req.user.role === "ADMIN" ? {id: validation.data} : {id: validation.data, OR: [{sourceBaseId: user.baseId },{ destinationBaseId: user.baseId }]};
        const transfer = await prisma.transfer.findFirst({
            where: whereCondition,
            include: {
            sourceBase: true,
            destinationBase: true,
            asset: true,
            initiatedBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true
                }
            }
        }
        });
        if(!transfer){
            return res.status(404).json({
                success: false,
                message: "Transfer record not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Transfers info retrieved successfully.",
            transfer
        })
    } catch(error){
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "error retrivinf the transfer"
        })
    }
}