import { includes, success } from "zod";
import prisma from "../config/prisma.js";
import { createPurchaseSchema } from "../validations/purchaseValidation.js";

export const createPurchase = async (req, res)=>{
    const validation = createPurchaseSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try{
        const user = req.user.userId;
        const {baseId, assetId, quantity, unitCost, supplier, purchaseDate, referenceNumber}  = validation.data;
        const isBaseExists = await prisma.base.findUnique({where: {id: baseId}});
        const isAssetExists = await prisma.asset.findUnique({where: {id: assetId}});
        if(!isBaseExists){
            return res.status(404).json({
                success: false,
                message: "Base not found"
            })
        }
        if(!isAssetExists){
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            })
        }
        const purchaseExists = await prisma.purchase.findUnique({where: {referenceNumber}});
        if(purchaseExists){
            return res.status(409).json({
                success: false,
                message: "Purchase with this reference number already exists"
            })
        }
        
const purchase = await prisma.$transaction(async (tx) => {
    await tx.inventory.upsert({
    where: {
        baseId_assetId: {
            baseId,
            assetId
        }
    },
    create: {
        baseId,
        assetId,
        quantityOnHand: quantity,
        quantityAssigned: 0
    },
    update: {
        quantityOnHand: {
            increment: quantity
        }
    }
});

    const newPurchase = await tx.purchase.create({
            data: {
                baseId,
                assetId,
                quantity,
                unitCost,
                totalCost: quantity * unitCost,
                supplier,
                purchaseDate,
                referenceNumber,
                recordedById: user,
            }
        })
        await tx.stockMovement.create({
            data: {
                baseId: baseId,
                assetId: assetId,
                movementType: "PURCHASE",
                quantity: quantity,
                referenceId: newPurchase.id,
                recordedById: user,
                notes: "stock received through purchase"
            }
        })
        return newPurchase;
});
        return res.status(201).json({
            success: true,
            message: "Purchase created successfully",
            purchase
        })
    } catch(error){
        if(error.code === 'P2002'){
            return res.status(409).json({
                success: false,
                message: "Purchase with this reference number already exists"
            })
        }
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const getAllPurchases = async (req, res)=>{
    try{
        const purchases = await prisma.purchase.findMany({
    select: {
        id: true,
        baseId: true,
        assetId: true,
        quantity: true,
        unitCost: true,
        totalCost: true,
        supplier: true,
        purchaseDate: true,
        referenceNumber: true,
        recordedById: true,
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
            message: "Purchases retrived successfully.",
            purchases
        })
    } catch(error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const getPurchaseById = async(req, res)=>{
    const {id} = req.params;
    const validation = z.string().uuid().safeParse(id);
    if(!validation.success){
        return res.status(400).json({success: false, message : validation.error.issues })
    }
    try {
        const purchases = await prisma.purchase.findUnique({
            where: {
            id: id
            },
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
        if (!purchases) {
            return res.status(404).json({
            success: false,
            message: "Purchase not found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Purchase retrived successfully",
            purchases
        })
    } catch(error){
        console.log(error);
        return res.status(500).json({
            success: false,
            message : "error fetching data"
        })
    }
}