import {createInventorySchema} from '../validations/inventoryValidation.js';
import { z } from 'zod';
import prisma from '../config/prisma.js';

export const createInventory = async (req, res)=>{
    const validation = createInventorySchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({success: false, message: validation.error.issues})
    }
    try {
        const {baseId, assetId, quantityOnHand, quantityAssigned} = validation.data;
        const isBaseExists = await prisma.base.findUnique({ where: {id: baseId}});
        const isAssetExists = await prisma.asset.findUnique({ where: {id: assetId}});
        if(!isBaseExists){
            return res.status(404).json({success: false, message: "Base not found"});
        }
        if(!isAssetExists){
            return res.status(404).json({success: false, message: "Asset not found"});
        }
        const isInventoryExists = await prisma.inventory.findUnique({ where: {baseId_assetId: {baseId, assetId}}});
        if(isInventoryExists){
            return res.status(409).json({success: false, message: "Inventory already exists for this base and asset combination"});
        }
        const inventory = await prisma.inventory.create({
            data: {
                baseId,
                assetId,
                quantityOnHand,
                quantityAssigned
            }
        })
        return res.status(201).json({success: true, message: "Inventory created successfully", inventory});
    } catch(error){
        if(error.code === 'P2002'){
            return res.status(409).json({success: false, message: "Inventory already exists for this base and asset combination"});
        }
        console.error(error);
        return res.status(500).json({success: false, message: "Internal server error"});
    }

}

export const getAllInventory = async (req, res)=>{
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        })
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Unauthorized access"
            })
        }
        if(req.user.role !== "ADMIN" && !user.baseId){
            return res.status(403).json({
                success: false,
                message: "No base assigned to this user."
            })
        }
        const whereCondition = req.user.role === "ADMIN"? {}: { baseId: user.baseId };
        const inventory = await prisma.inventory.findMany({
            where: whereCondition,
            include: {
                base: true,
                asset: true
            }
        })
        console.log("Logged-in user:", req.user);
        console.log("User from database:", user);
        console.log("Where condition:", whereCondition);
        return res.status(200).json({
            success: true,
            message: "Inventory retrieved successfully",
            inventory
        });
    } catch(error){
        console.error(error);
        return res.status(500).json({success: false, message: "Internal server error"});
    }
}

export const getInventoryById = async (req, res)=>{
    const { id } = req.params;
    const validation = z.string().uuid().safeParse(id);
    if(!validation.success){
        return res.status(400).json({success: false, message: "Invalid inventory ID"});
    }
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                baseId: true
            }
        })
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Unauthorized access"
            })
        }
        if(req.user.role !== "ADMIN" && !user.baseId){
            return res.status(403).json({
                success: false,
                message: "No base assigned to this user."
            })
        }
        const whereCondition = req.user.role === "ADMIN"? {}: { baseId: user.baseId };
        const inventory = await prisma.inventory.findFirst({
            where: { 
                ...whereCondition,
                id: validation.data
            },
            include: {
                base: true,
                asset: true
            }
        })
        if(!inventory){
            return res.status(404).json({success: false, message: "Inventory not found"});
        }
        return res.status(200).json({
            success: true,
            message: "Inventory retrieved successfully",
            inventory
        });
    } catch(error){
        console.error(error);
        return res.status(500).json({success: false, message: "Internal server error"});
    }
}

// export const updateInventory = async (req, res)=>{
//     const { id } = req.params;
//     const validation = z.string().uuid().safeParse(id);
//     if(!validation.success){
//         return res.status(400).json({success: false, message: "Invalid inventory ID"});
//     }
//     try{
//         const {quantityOnHand, quantityAssigned} = req.body;
//         const inventoryExists = await prisma.inventory.findUnique({
//             where: {
//                 id
//             }
//         })
//         if(!inventoryExists){
//             return res.status(404).json({success: false, message: "Inventory not found"});
//         }
//         const Inventory = await prisma.inventory.update({
//             where: {
//                 id
//             },
//             data: {
//                 quantityOnHand,
//                 quantityAssigned
//             }
//         })
//         return res.status(200).json({
//             success: true, 
//             message: "Inventory updated successfully", 
//             Inventory});
//     } catch(error){
//         console.error(error);
//         return res.status(500).json({success: false, message: "Internal server error"});
//     }
// }