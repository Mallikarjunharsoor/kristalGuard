import prisma from "../src/config/prisma.js";
import bcrypt from "bcryptjs";

const bases = [
    {
        name: "Southern Command",
        code: "SC001",
        location: "Pune, Maharashtra"
    },
    {
        name: "Western Command",
        code: "WC001",
        location: "Chandigarh, Punjab"
    },
    {
        name: "Northern Command",
        code: "NC001",
        location: "Udhampur, Jammu and Kashmir"
    },
    {
        name: "Eastern Command",
        code: "EC001",
        location: "Kolkata, West Bengal"
    }
];

const assets = [
    {
        name: "Military Transport Truck",
        assetCode: "AST001",
        category: "Vehicles",
        description: "Heavy-duty military transport vehicle",
        unit: "Units"
    },
    {
        name: "Utility Vehicle",
        assetCode: "AST002",
        category: "Vehicles",
        description: "General purpose utility vehicle",
        unit: "Units"
    },
    {
        name: "Communication Radio",
        assetCode: "AST003",
        category: "Communication",
        description: "Portable military communication equipment",
        unit: "Units"
    },
    {
        name: "Satellite Communication System",
        assetCode: "AST004",
        category: "Communication",
        description: "Satellite communication equipment",
        unit: "Units"
    },
    {
        name: "Medical Kit",
        assetCode: "AST005",
        category: "Medical",
        description: "Emergency medical supply kit",
        unit: "Kits"
    },
    {
        name: "First Aid Supplies",
        assetCode: "AST006",
        category: "Medical",
        description: "Medical first aid supplies",
        unit: "Boxes"
    },
    {
        name: "Protective Helmet",
        assetCode: "AST007",
        category: "Protective Equipment",
        description: "Protective headgear",
        unit: "Units"
    },
    {
        name: "Bullet Resistant Vest",
        assetCode: "AST008",
        category: "Protective Equipment",
        description: "Personal protective equipment",
        unit: "Units"
    },
    {
        name: "Night Vision Device",
        assetCode: "AST009",
        category: "Electronics",
        description: "Night observation equipment",
        unit: "Units"
    },
    {
        name: "Power Generator",
        assetCode: "AST010",
        category: "Electrical",
        description: "Portable power generator",
        unit: "Units"
    },
    {
        name: "Engineering Toolkit",
        assetCode: "AST011",
        category: "Engineering",
        description: "General engineering maintenance toolkit",
        unit: "Kits"
    },
    {
        name: "Fuel Container",
        assetCode: "AST012",
        category: "General Supplies",
        description: "Military fuel storage container",
        unit: "Units"
    }
];

const commanderUsers = [
    {
        name: "Rajesh Kumar",
        email: "commander.south@kristalguard.com",
        role: "BASE_COMMANDER",
        baseCode: "SC001"
    },
    {
        name: "Arjun Sharma",
        email: "commander.west@kristalguard.com",
        role: "BASE_COMMANDER",
        baseCode: "WC001"
    },
    {
        name: "Vikram Singh",
        email: "commander.north@kristalguard.com",
        role: "BASE_COMMANDER",
        baseCode: "NC001"
    },
    {
        name: "Amit Verma",
        email: "commander.east@kristalguard.com",
        role: "BASE_COMMANDER",
        baseCode: "EC001"
    }
];

const logisticsUsers = [
    {
        name: "Kiran Patil",
        email: "logistics.south@kristalguard.com",
        role: "LOGISTICS_OFFICER",
        baseCode: "SC001"
    },
    {
        name: "Rahul Desai",
        email: "logistics.west@kristalguard.com",
        role: "LOGISTICS_OFFICER",
        baseCode: "WC001"
    },
    {
        name: "Suresh Reddy",
        email: "logistics.north@kristalguard.com",
        role: "LOGISTICS_OFFICER",
        baseCode: "NC001"
    },
    {
        name: "Manoj Das",
        email: "logistics.east@kristalguard.com",
        role: "LOGISTICS_OFFICER",
        baseCode: "EC001"
    }
];

async function seedDatabase() {
    try {
        console.log("Starting database seeding...");

        await prisma.$transaction(
            async (tx) => {

                // 1. Find existing administrator
                const admin = await tx.user.findFirst({
                    where: { role: "ADMIN" }
                });

                if (!admin) {
                    throw new Error("Existing ADMIN account not found.");
                }

                console.log("Existing administrator found.");

                // 2. Create bases
                const createdBases = [];

                for (const baseData of bases) {
                    const base = await tx.base.upsert({
                        where: { code: baseData.code },
                        update: {
                            name: baseData.name,
                            location: baseData.location
                        },
                        create: baseData
                    });

                    createdBases.push(base);
                }

                console.log("Four bases created/verified.");

                // 3. Create assets
                const createdAssets = [];

                for (const assetData of assets) {
                    const asset = await tx.asset.upsert({
                        where: { assetCode: assetData.assetCode },
                        update: assetData,
                        create: assetData
                    });

                    createdAssets.push(asset);
                }

                console.log("Assets created/verified.");

                // 4. Create users
                const passwordHash = await bcrypt.hash(
                    "Kg@Demo2026!",
                    12
                );

                const allUsers = [
                    ...commanderUsers,
                    ...logisticsUsers
                ];

                for (const userData of allUsers) {
                    const base = createdBases.find(
                        b => b.code === userData.baseCode
                    );

                    await tx.user.upsert({
                        where: { email: userData.email },
                        update: {
                            name: userData.name,
                            role: userData.role,
                            baseId: base.id
                        },
                        create: {
                            name: userData.name,
                            email: userData.email,
                            passwordHash,
                            role: userData.role,
                            baseId: base.id
                        }
                    });
                }

                console.log("Eight users created/verified.");

                // 5. Create inventory and opening balances
                for (let baseIndex = 0; baseIndex < createdBases.length; baseIndex++) {

                    const base = createdBases[baseIndex];

                    for (let i = 0; i < createdAssets.length; i++) {

                        const asset = createdAssets[i];

                        const quantity = 20 + (i * 5) + (baseIndex * 10);

                        const inventory = await tx.inventory.upsert({
                            where: {
                                baseId_assetId: {
                                    baseId: base.id,
                                    assetId: asset.id
                                }
                            },
                            update: {},
                            create: {
                                baseId: base.id,
                                assetId: asset.id,
                                quantityOnHand: quantity,
                                quantityAssigned: 0
                            }
                        });

                        const movementReference =
                            `SEED-OPENING-${base.code}-${asset.assetCode}`;

                        const existingMovement =
                            await tx.stockMovement.findFirst({
                                where: {
                                    referenceId: movementReference
                                }
                            });

                        if (!existingMovement) {
                            await tx.stockMovement.create({
                                data: {
                                    baseId: base.id,
                                    assetId: asset.id,
                                    movementType: "OPENING_BALANCE",
                                    quantity: inventory.quantityOnHand,
                                    referenceId: movementReference,
                                    recordedById: admin.id,
                                    notes: "Initial stock allocation"
                                }
                            });
                        }
                    }
                }

                console.log("Inventory and opening balances created/verified.");

            },
            {
                maxWait: 10000,
                timeout: 30000
            }
        );

        console.log("Database seeding completed successfully!");

    } catch (error) {
        console.error("Database seeding failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

seedDatabase();