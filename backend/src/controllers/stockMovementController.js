import z, { success } from "zod";
import prisma from "../config/prisma.js";

export const getAllStockMovements = async(req, res)=>{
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

        if(req.user.role !== "ADMIN" && !user.baseId) {
            return res.status(403).json({
                success: false,
                message: "You are not assigned to any base."
            });
        }
        const whereCondition = req.user.role === "ADMIN" ? {} : { baseId: user.baseId };
        const requestedLimit = Number(req.query.limit)

        const stockMovements = await prisma.stockMovement.findMany({
            where: whereCondition,
            orderBy: {
                createdAt: 'desc'
            },
            ...(Number.isInteger(requestedLimit) && requestedLimit > 0 ? { take: Math.min(requestedLimit, 50) } : {}),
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
        return res.status(200).json({
            success: true,
            message: "Stock movements retrieved successfully.",
            stockMovements
        })
    } catch(error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Error retriving stock movements."
        })
    }
}

export const getStockMovementById = async(req, res)=>{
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
        const stockMovement = await prisma.stockMovement.findUnique({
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
        if(!stockMovement){
            return res.status(404).json({
                success: false,
                message: "No stock Movement found."
            })
        }
        return res.status(200).json({
            success: true,
            message: "Stock Movement retrieved successfully.",
            stockMovement
        })
    } catch(error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Error retriving the Stock Movement."
        })
    }
}