import userModel from "../models/user.model.js"
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js"
import redis from "../services/redis.service.js";



export async function register(req, res) {
    const { username, email, password } = req.body;


    const isUserAlreadyExits = await userModel.findOne({
        $or: [{ username }, { email }]
    })
    if (isUserAlreadyExits) {
        return res.status(400).json({
            message: "User with this email or username already exists",
            success: false,
            err: "User already exists "
        })
    }

    const user = await userModel.create({
        username,
        email,
        password,
        verified: true // Auto-verify for easier dev testing
    })

    const emailVerificationToken = jwt.sign({
        email: user.email,
    }, process.env.JWT_SECRET)


    await sendEmail({
        to: email,
        subject: "Verify to COSMICX AI",
        html: `
        <p>Hi ${username}</p>
        <p>Click on the link below to verify your email</p>
        <a href="http://localhost:3000/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken)}">Verify Email</a>
        <p>If you did not create this account, please ignore this email</p>
        <p>Thanks</p>
        <p>COSMICX AI Team</p>
           `
    })

    res.status(201).json({
        message: "User registered successfully",
        success: true,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


export async function login(req, res) {
    const { email: rawEmail, password } = req.body;
    const email = rawEmail?.trim().toLowerCase();

    console.log("Login Attempt:", { email, passwordProvided: !!password });
    const user = await userModel.findOne({ email });

    if (!user) {
        console.log("Login Failed: User not found for email:", email);
        return res.status(400).json({
            message: "User not found with this email",
            success: false,
            err: "User not found"
        })
    }


    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
        console.log("Login Failed: Incorrect password for user:", email);
        return res.status(400).json({
            message: "Incorrect password. Please try again.",
            success: false,
            err: "Incorrect Password"
        })
    }

    if (!user.verified) {
        user.verified = true; // Auto-verify existing users on attempt for dev
        await user.save();
    }
    const token = jwt.sign({
        id: user._id,
        username: user.username,
    }, process.env.JWT_SECRET, { expiresIn: "7d" })

    res.cookie("token", token)


    res.status(200).json({
        message: 'Login successfully',
        success: true,
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}


export async function getMe(req, res) {
    const userId = req.user.id;

    const user = await userModel.findById(userId).select("-password");

    if (!user) {
        return res.status(404).json(
            {
                message: "User not found",
                success: false,
                err: "User not found"
            }
        )
    }

    res.status(200).json({
        message: "User detail fetched successfully",
        success: true,
        user
    })


}


export async function logout(req, res) {
    const token = req.cookies.token;
    if(!token){
        return res.status(400).json({
            message: "No token found",
            success: false,
            err: "No token found"
        })
    }       
    
    res.clearCookie("token")
    
    try {
        if (redis.isReady) {
            await redis.set(token, Date.now().toString(), "EX", 60 * 60)
        }
    } catch(redisErr) {
        console.log("Redis set skipped:", redisErr.message);
    }

    res.status(200).json({
        message: "Logout successfully",
        success: true,
    })
}   


export async function verifyEmail(req, res) {
    const { token } = req.query;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel.findOne({ email: decoded.email })


        if (!user) {
            return res.status(400).json({
                message: "Invalid token",
                success: false,
                err: "User not found"
            })
        }
        user.verified = true;

        await user.save();


        const html = `
        <p>Hi ${user.username}</p>
        <p>Your email has been verified successfully</p>
        <p>Thanks</p>
        <p>COSMICX AI Team</p>
        `


        res.send(html);

    } catch (error) {
        console.error("Verification Error:", error.message);
        res.status(400).json({
            message: error.name === "TokenExpiredError" ? "Verification link has expired" : "Invalid or corrupted token",
            success: false,
            err: error.message
        })
    }
}