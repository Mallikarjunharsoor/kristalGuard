import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../config/prisma.js";

const TOKEN_EXPIRY = "1d";
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;
const registerSchema = z.object({
    name: z.string().trim().min(2),
    email: z.string().trim().email(),
    password: z.string().min(8),
    role:z.enum(["ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"]),
    baseId:	z.string().uuid().nullable().optional()
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
});

// Register user
export const registerUser = async (req, res) => {
    try {
        // 1. Validate request body
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        // 2. Extract and normalize data
        const { name, email, password, role, baseId } = validation.data;

        const normalizedEmail = email.trim().toLowerCase();

        // 3. Validate base assignment
        if (role === "ADMIN" && baseId) {
            return res.status(400).json({
                success: false,
                message: "Admin users cannot be assigned to a base."
            });
        }

        if (role !== "ADMIN" && !baseId) {
            return res.status(400).json({
                success: false,
                message: "Base assignment is required for this role."
            });
        }

        // 4. Check whether email already exists
        const existingUser = await prisma.user.findUnique({
            where: {
                email: normalizedEmail
            }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        // 5. Verify base exists
        if (role !== "ADMIN") {
            const base = await prisma.base.findUnique({
                where: {
                    id: baseId
                }
            });

            if (!base) {
                return res.status(404).json({
                    success: false,
                    message: "Selected base does not exist."
                });
            }
        }

        // 6. Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // 7. Create user
        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                passwordHash,
                role,
                baseId: role === "ADMIN" ? null : baseId
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                baseId: true,
                createdAt: true
            }
        });

        // 8. Return response
        return res.status(201).json({
            success: true,
            message: "User created successfully.",
            user
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};


// Login user
export const loginUser = async (req, res) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
        }

        const { email, password } = validation.data;

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: TOKEN_EXPIRY
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: COOKIE_MAX_AGE
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Logout user
export const logoutUser = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

export const getCurrentUser = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                baseId: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get current user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                baseId: true,
                base: {
                    select: {
                        id: true,
                        name: true,
                        code: true,
                        location: true
                    }
                },
                createdAt: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully.",
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get all users error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent deleting the currently logged-in admin
        if (id === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account."
            });
        }

        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        recordedPurchases: true,
                        stockMovements: true,
                        initiatedTransfers: true,
                        createdAssignments: true,
                        recordedExpenditures: true
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Prevent deleting the last admin
        if (user.role === "ADMIN") {
            const adminCount = await prisma.user.count({
                where: { role: "ADMIN" }
            });

            if (adminCount <= 1) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot delete the last administrator."
                });
            }
        }

        const activityCount = Object.values(user._count)
            .reduce((total, count) => total + count, 0);

        if (activityCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete this user because they have recorded activities."
            });
        }

        await prisma.user.delete({
            where: { id }
        });

        return res.status(200).json({
            success: true,
            message: "User deleted successfully."
        });

    } catch (error) {
        console.error("Delete user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};