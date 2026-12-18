import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import prisma from "./config/prisma.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true
    })
);

// Request parsing
app.use(express.json());
app.use(cookieParser());

// Logging
app.use(morgan("dev"));

// Welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to KristalGuard API"
    });
});

// Health check
app.get("/api/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            message: "KristalGuard API and database are working!",
            database: "Connected"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed",
            database: "Disconnected"
        });
    }
});

// Authentication routes
app.use("/api/auth", authRoutes);

export default app;