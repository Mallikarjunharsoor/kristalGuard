import prisma from '../config/prisma.js';
import { createBaseSchema, updateBaseSchema } from '../validations/baseValidation.js';

export const createBase = async (req, res)=>{
    const validation = createBaseSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    const { name, code, location } = validation.data;
    try{
    const alreadyExists = await prisma.base.findUnique({
        where: {
            code: code,
        }
    })
    if(alreadyExists){
        return res.status(409).json({
            success: false,
            message: "The base already exists with this code."
        })
    }
    const base = await prisma.base.create({
        data: {
            name: name,
            code: code,
            location: location
        }
    })
    return res.status(201).json({
        success: true,
        message: `Base succusfully created with code ${code}`,
        base
    })
} catch(error){
    return res.status(500).json({
        success: false,
        message: "error creating a base"
    })
}
}


export const getAllBases = async (req, res) => {
    try {
        const whereCondition =
            req.user.role === 'ADMIN'
                ? {}
                : { id: req.user.baseId };

        const bases = await prisma.base.findMany({
            where: whereCondition
        });

        return res.status(200).json({
            success: true,
            message: "Bases retrieved successfully",
            bases
        });

    } catch (error) {
        console.error("Get all bases error:", error);

        return res.status(500).json({
            success: false,
            message: "Error retrieving bases"
        });
    }
};

export const getBaseById = async (req, res)=>{
    const {id} = req.params;
    try{
        const base = await prisma.base.findUnique({
            where: {
                id: id
            }
        })
        if(!base){
            return res.status(404).json({
                success: false,
                message: "Base not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Base retrieved successfully",
            base
        })
    } catch(error){
        console.error("Get base by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "error retrieving base"
        })
    }
}

export const updateBase = async (req, res)=>{
    const {id} = req.params;
    const validation = updateBaseSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
     if(Object.keys(validation.data).length === 0){
            return res.status(400).json({
                success: false,
                message: "No valid fields to update"
            })
        }
    try {
        const { name, code, location } = validation.data;
        const isBaseExists = await prisma.base.findUnique({
            where: {
                id: id
            }
        })
        if(!isBaseExists){
            return res.status(404).json({
                success: false,
                message: "Base not found"
            })
        }
        const base = await prisma.base.update({
            where: {
                id: id
            },
            data: {
                name,
                code,
                location
            }
        })
        return res.status(200).json({
            success: true,
            message: "Base updated successfully",
            base
        })
    } catch (error){
        if (error.code === "P2002") {
            return res.status(409).json({
            success: false,
            message: "Base code already exists"
            });
        }
        console.error("Update base error:", error);
        return res.status(500).json({
            success: false,
            message: "error updating base"
        })
    }
}

export const deleteBase = async (req, res)=>{
    const {id} = req.params;
    try{
        const isBaseExists = await prisma.base.findUnique({
            where: {
                id: id
            }
        })
        if(!isBaseExists){
            return res.status(404).json({
                success: false,
                message: "Base not found"
            })
        }
        const userCount = await prisma.user.count({
            where: { baseId: id }
        });
        const inventoryCount = await prisma.inventory.count({
            where: { baseId: id}
        })
        if (userCount > 0 || inventoryCount > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete base with associated users or inventory"
            });
        }
        await prisma.base.delete({
            where: {
                id: id
            }
        })
        return res.status(200).json({
            success: true,
            message: "Base deleted successfully"
        })
    } catch(error){
        console.error("Delete base error:", error);
        return res.status(500).json({
            success: false,
            message: "error deleting base"
        })
    }
}