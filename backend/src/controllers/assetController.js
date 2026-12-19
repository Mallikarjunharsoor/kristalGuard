import prisma from '../config/prisma.js';
import { createAssetSchema, updateAssetSchema } from '../validations/assetValidation.js';

export const createAsset = async (req, res)=>{
    const validation = createAssetSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    try{
        const { name, assetCode, category, description, unit } = validation.data;
        const alreadyExists = await prisma.asset.findUnique({
            where: {
                assetCode: assetCode,
            }
        })
        if(alreadyExists){
            return res.status(409).json({
                success: false,
                message: "The asset already exists with this asset code."
            })
        }
        const asset = await prisma.asset.create({
            data: {
                name: name,
                assetCode: assetCode,
                category: category,
                description: description,
                unit: unit
            }
        })
        return res.status(201).json({
            success: true,
            message: `Asset successfully created with asset code ${assetCode}`,
            asset
        })
    } catch(error){
        if(error.code === 'P2002'){
            return res.status(409).json({
                success: false,
                message: "The asset already exists with this asset code."
            })
        }
        console.error("Create asset error:", error);
        return res.status(500).json({
            success: false,
            message: "Error creating an asset"
        })
    }   
}

export const getAllAssets = async (req, res)=>{
    try{
        const assets = await prisma.asset.findMany();
        if(assets.length === 0){
            return res.status(200).json({
                success: true,
                message: "No assets found.",
                assets: []
            })
        }
        return res.status(200).json({
            success: true,
            message: "Assets found.",
            assets
        })
    } catch(error){
        console.error("Get all assets error:", error);
        return res.status(500).json({
            success: false,
            message: "Error fetching assets"
        })
    }
}

export const getAssetById = async (req, res)=>{
    const {id} = req.params;
    try{
        const asset = await prisma.asset.findUnique({
            where: {
                id: id
            }
        })
        if(!asset){
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Asset found",
            asset
        })
    } catch(error){
        console.error("Get asset by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Error fetching asset"
        })
    }
}

export const updateAsset = async (req, res) => {
    const { id } = req.params;
    const validation = updateAssetSchema.safeParse(req.body);
    if(!validation.success){
        return res.status(400).json({
            success: false,
            message: validation.error.issues
        })
    }
    if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
    });
}
    try{
        const { name, assetCode, category, description, unit } = validation.data;
        const assetExists = await prisma.asset.findUnique({
            where: {
                id: id
            }
        })
        if(!assetExists){
            return res.status(404).json({
                success: false,
                message: "Asset not found"
            })
        }
        const asset = await prisma.asset.update({
            where: {
                id: id
            },
            data: {
                name,
                assetCode,
                category,
                description,
                unit
            }
        })

        return res.status(200).json({
            success: true,
            message: "Asset updated successfully",
            asset
        })
    } catch(error){
        if(error.code === 'P2002'){
            return res.status(409).json({
                success: false,
                message: "Asset code already exists"
            })
        }
        console.error("Update asset error:", error);
        return res.status(500).json({
            success: false,
            message: "Error updating asset"
        })
    }
}

export const deleteAsset = async (req, res)=>{
    const {id} = req.params;
    try{
        const assetExists = await prisma.asset.findUnique({
            where: {
                id: id
            }
        })
        if(!assetExists){
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            })
        }
        const inventoryCount = await prisma.inventory.count({
            where: {assetId : id}
        });
        if(inventoryCount > 0){
            return res.status(409).json({
                success: false,
                message: "cannot delete asset as it is associated with existing inventory items."
            })
        }
        await prisma.asset.delete({
            where: {
                id: id
            }
        })
        return res.status(200).json({
            success: true,
            message: 'Asset deleted successfully'
        })
    } catch(error){
        console.error("Delete asset error:", error);
        return res.status(500).json({
            success: false,
            message: "Error deleting asset"
        })
    }
}