import express from "express";
import dotenv from "dotenv";
dotenv.config()
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import connectDB from "./config/db.js";
import cors from "cors"
const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 3000;
app.use(cors({
    origin:"http://localhost:5174",
    credentials:true
}))

app.listen(PORT, () => {
    connectDB();
    console.log(`Server is running on port ${PORT}`);
});
