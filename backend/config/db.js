import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_DB_URL);
        console.log("MongoDB connected");
    } catch (error) {
        console.log("Error: " + error.message);
        // process.exit(1); // Commented out to allow server to start for debugging
    }
};

export default connectDB;
