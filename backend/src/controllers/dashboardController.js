import prisma from "../config/prisma.js";

const getISTDate = (date = new Date()) => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
};

const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
};

const getDateRange = (start, end) => {
    const today = getISTDate();

    const startDate = start || `${today.slice(0, 7)}-01`;
    const endDate = end || today;

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid date format. Use YYYY-MM-DD.");
    }

    if (startDate > endDate) {
        throw new Error("Start date cannot be after end date.");
    }

    const nextDay = new Date(`${endDate}T00:00:00.000Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    return {
        startDate: new Date(`${startDate}T00:00:00+05:30`),
        endDate: new Date(
            `${nextDay.toISOString().slice(0, 10)}T00:00:00+05:30`
        )
    };
};

export const getDashboardStats = async (req, res) => {
    try {
        // 1. Read dashboard filters
        const {
            startDate: start,
            endDate: end,
            baseId: selectedBaseId,
            category
        } = req.query;

        // 2. Get selected date range
        let dateRange;

        try {
            dateRange = getDateRange(start, end);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        // 3. Determine accessible base
        const isAdmin = req.user.role === "ADMIN";
        let baseId = null;

        if (isAdmin) {
            baseId = selectedBaseId || null;
        } else {
            const user = await prisma.user.findUnique({
                where: {
                    id: req.user.userId
                },
                select: {
                    baseId: true
                }
            });

            if (!user || !user.baseId) {
                return res.status(403).json({
                    success: false,
                    message: "User is not assigned to any base."
                });
            }

            baseId = user.baseId;
        }

        // 4. Validate selected base
        if (baseId) {
            const baseExists = await prisma.base.findUnique({
                where: {
                    id: baseId
                },
                select: {
                    id: true
                }
            });

            if (!baseExists) {
                return res.status(404).json({
                    success: false,
                    message: "Selected base not found."
                });
            }
        }

        // 5. Build common filters
        const movementFilter = {
            ...(baseId && { baseId }),
            ...(category && {
                asset: {
                    category
                }
            })
        };

        // 6. Get opening balance movements
        const openingMovements = await prisma.stockMovement.groupBy({
            by: ["movementType"],
            where: {
                ...movementFilter,
                occurredAt: {
                    lt: dateRange.startDate
                }
            },
            _sum: {
                quantity: true
            }
        });

        // 7. Get movements during selected period
        const periodMovements = await prisma.stockMovement.groupBy({
            by: ["movementType"],
            where: {
                ...movementFilter,
                occurredAt: {
                    gte: dateRange.startDate,
                    lt: dateRange.endDate
                }
            },
            _sum: {
                quantity: true
            }
        });

        // Helper to retrieve movement totals
        const getMovementTotal = (movements, type) => {
            const movement = movements.find(
                item => item.movementType === type
            );

            return movement?._sum.quantity || 0;
        };

        // 8. Calculate opening balance
        const openingBalance =
            getMovementTotal(openingMovements, "OPENING_BALANCE") +
            getMovementTotal(openingMovements, "PURCHASE") +
            getMovementTotal(openingMovements, "TRANSFER_IN") -
            getMovementTotal(openingMovements, "TRANSFER_OUT") -
            getMovementTotal(openingMovements, "EXPENDITURE");

        // 9. Calculate period movements
        const purchases = getMovementTotal(
            periodMovements,
            "PURCHASE"
        );

        const transfersIn = getMovementTotal(
            periodMovements,
            "TRANSFER_IN"
        );

        const transfersOut = getMovementTotal(
            periodMovements,
            "TRANSFER_OUT"
        );

        const expendedStock = getMovementTotal(
            periodMovements,
            "EXPENDITURE"
        );

        // 10. Calculate net movement and closing balance
        const netMovement =
            purchases + transfersIn - transfersOut;

        const closingBalance =
            openingBalance + netMovement - expendedStock;

        // 11. Calculate currently assigned assets
        const assignmentMovements = await prisma.stockMovement.groupBy({
            by: ["movementType"],
            where: {
                ...movementFilter,
                movementType: {
                    in: ["ASSIGNMENT", "RETURN"]
                },
                occurredAt: {
                    lt: dateRange.endDate
                }
            },
            _sum: {
                quantity: true
            }
        });

        const assignedStock =
            getMovementTotal(assignmentMovements, "ASSIGNMENT") -
            getMovementTotal(assignmentMovements, "RETURN");

        // 12. Calculate available stock
        const availableStock = closingBalance - assignedStock;

        // 13. Send dashboard statistics
        return res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully.",
            stats: {
                openingBalance,
                closingBalance,
                netMovement,
                purchases,
                transfersIn,
                transfersOut,
                assignedStock,
                expendedStock,

                totalStock: closingBalance,
                availableStock
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve dashboard statistics."
        });
    }
};

export const getRecentActivities = async (req, res) => {
    try {
        const isAdmin = req.user.role === "ADMIN";

        let baseId = null;

        // Get logged-in user's base
        if (!isAdmin) {
            const user = await prisma.user.findUnique({
                where: {
                    id: req.user.userId
                },
                select: {
                    baseId: true
                }
            });

            if (!user || !user.baseId) {
                return res.status(403).json({
                    success: false,
                    message: "User is not assigned to any base."
                });
            }

            baseId = user.baseId;
        }

        const whereCondition = isAdmin ? {} : { baseId };

        // Retrieve latest five activities
        const activities = await prisma.stockMovement.findMany({
            where: whereCondition,

            orderBy: {
                createdAt: "desc"
            },

            take: 5,

            include: {
                asset: true,
                base: true,
                recordedBy: {
                    select: {
                        id: true,
                        name: true,
                        role: true
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: "Recent activities retrieved successfully.",
            activities
        });

    } catch (error) {
        console.error("Recent activities error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve recent activities."
        });
    }
};