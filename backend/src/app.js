import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import baseRoutes from "./routes/baseRoutes.js";
import prisma from "./config/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import transferRoutes from "../src/routes/transferRoutes.js";
import assignmentRoutes from "../src/routes/assignmentRoutes.js";
import expenditureRoutes from "../src/routes/expenditureRoutes.js";
import stockMovementsRoutes from "../src/routes/stockMovementRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
const app = express();
import { validateOrigin } from "./middleware/originValidation.js";

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true
    })
);
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use(validateOrigin);
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to KristalGuard API"
    });
});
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


app.use("/api/auth", authRoutes);
app.use("/api/bases", baseRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/purchases", purchaseRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/expenditures", expenditureRoutes);
app.use("/api/stock-movements", stockMovementsRoutes);
app.use("/api/dashboard", dashboardRoutes);
export default app;