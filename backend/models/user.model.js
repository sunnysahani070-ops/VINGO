import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: false,
        default: null
    },
    mobile: {
        type: String,
        required: false,
        default: null
    },
    role: {
        type: String,
        enum:["user","owner","deliveryboy"],
        required: true,
        default: "user"
    },
    resetToken: {
        type: String,
        default: null
    },
    resetTokenExpiry: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;
