import "dotenv/config";
import fs from "fs";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        ca: fs.readFileSync("./certs/ca.pem", "utf8")
    }
});

const prisma = new PrismaClient({
    adapter
});

export default prisma;