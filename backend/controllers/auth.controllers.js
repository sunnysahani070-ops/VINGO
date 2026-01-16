import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import genToken from "../utils/token.js";

export const signup = async (req, res) => {
    try {
        const { fullname, email, password, mobile, role } = req.body;
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
        if (mobile.length < 10) {
            return res.status(400).json({ message: "Mobile number must be at least 10 digits" });
        }

        const hashPassword = await bcryptjs.hash(password, 10);

        const newUser = new User({
            fullname,
            email,
            password: hashPassword,
            mobile,
            role
        });

        await newUser.save();

        const token = await genToken(newUser._id);
        res.cookie("token", token, {
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true
        });

        return res.status(201).json({
            message: "User created successfully",
            user: {
                _id: newUser._id,
                fullname: newUser.fullname,
                email: newUser.email,
                mobile: newUser.mobile,
                role: newUser.role
            },
            token
        });
    } catch (error) {
        console.log("Error: " + error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const isMatch = await bcryptjs.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "1h"
        });

        res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                mobile: user.mobile,
                role: user.role
            },
            token
        });
    } catch (error) {
        console.log("Error: " + error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const logout = async(req,res) => {
    try{
        res.clearCookie("token")
        return res.status(200).json({message:"log out successfully"})
    }catch(error){
        return res.status(500).json({ message: `Sign out error: ${error.message}` })

    }
}

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Generate a reset token (valid for 1 hour)
        const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: "1h"
        });

        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

        // Save token and expiry to user
        user.resetToken = resetToken;
        user.resetTokenExpiry = resetTokenExpiry;
        await user.save();

        // TODO: Send email with reset link
        // For now, return the reset link (in production, send via email service)
        const resetLink = `http://localhost:5176/forgotpassword?token=${resetToken}`;

        return res.status(200).json({
            message: "Password reset link has been sent to your email",
            resetLink // Remove this in production
        });
    } catch (error) {
        console.log("Error: " + error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        // Verify the token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if token matches and hasn't expired
        if (user.resetToken !== token || new Date() > user.resetTokenExpiry) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        // Hash new password
        const hashPassword = await bcryptjs.hash(newPassword, 10);

        // Update user password and clear reset token
        user.password = hashPassword;
        user.resetToken = null;
        user.resetTokenExpiry = null;
        await user.save();

        return res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
        console.log("Error: " + error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const googleAuth = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(400).json({ message: "ID token is required" });
        }

        // Verify the ID token
        const admin = (await import("../config/firebase.js")).default;
        if (!admin.apps.length) {
            return res.status(500).json({ message: "Firebase Admin not initialized" });
        }
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { uid, email, name, picture } = decodedToken;

        // Check if user exists
        let user = await User.findOne({ email });
        if (!user) {
            // Create new user
            user = new User({
                fullname: name || email.split('@')[0],
                email,
                password: null, // No password for Google users
                mobile: '', // Can be updated later
                role: 'user'
            });
            await user.save();
        }

        // Generate JWT
        const token = await genToken(user._id);
        res.cookie("token", token, {
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true
        });

        return res.status(200).json({
            message: "Google authentication successful",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                mobile: user.mobile,
                role: user.role
            },
            token
        });
    } catch (error) {
        console.log("Error: " + error.message);
        res.status(500).json({ message: "Google authentication failed" });
    }
};;
