import userModel from "../models/user.model.js"
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js"
import redis from "../services/redis.service.js";



export async function register(req, res) {
    const { username, email, password } = req.body;

    // Check if user already exists in the actual database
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

    // Generate a token containing ALL registration data
    // This allows for "stateless" pending registration without cluttering the DB
    const emailVerificationToken = jwt.sign({
        username,
        email,
        password // We will save this to DB only after verification
    }, process.env.JWT_SECRET, { expiresIn: '1h' })


    const backendUrl = process.env.NODE_ENV === "DEVELOPMENT" ? "http://localhost:3000" : "https://perplexity-iwx0.onrender.com";
    const verificationUrl = `${backendUrl}/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken)}`;

    // Log the link for developer convenience
    console.log("\n------------------------------------------------");
    console.log("🚀 DEV VERIFICATION LINK (Stateless Flow):");
    console.log(verificationUrl);
    console.log("------------------------------------------------\n");

    const emailSent = await sendEmail({
        to: email,
        subject: "Finalize your COSMICX AI Registration",
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h1 style="color: #6200ee; text-align: center;">COSMICX AI</h1>
            <p>Hi <strong>${username}</strong>,</p>
            <p>To initialize your account and authorize your credentials, please verify your email address below:</p>
            <div style="text-align: center; margin: 30px 0;">
                <a href="${verificationUrl}" 
                   style="background-color: #6200ee; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
                    FINALIZE REGISTRATION
                </a>
            </div>
            <p style="font-size: 0.8em; color: #666;">This link will expire in 1 hour. If you did not request this, you can safely ignore this email.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="text-align: center; font-size: 0.7em; color: #999;">&copy; 2026 COSMICX AI. Precision Engineering.</p>
        </div>
        `
    })

    res.status(200).json({
        message: "Verification link transmitted. Account will be created upon verification.",
        success: true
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
        return res.status(403).json({
            message: "Email address not verified. Please check your inbox for the authorization link.",
            success: false,
            isUnverified: true,
            err: "Email Not Verified"
        });
    }
    const token = jwt.sign({
        id: user._id,
        username: user.username,
    }, process.env.JWT_SECRET, { expiresIn: "7d" })

    res.cookie("token", token, {
        httpOnly: true,
        secure: true, // Required for sameSite: 'none'
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    })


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
    if (!token) {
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
    } catch (redisErr) {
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
        const { username, email, password } = decoded;

        // Atomic check: Ensure user wasn't registered while waiting for verification
        const existingUser = await userModel.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).send(`
                <div style="font-family: sans-serif; padding: 40px; text-align: center;">
                    <h1>Account Already Active</h1>
                    <p>An account with this email or username has already been initialized.</p>
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" style="color: #6200ee;">Proceed to Login</a>
                </div>
            `);
        }

        // CREATE The user only now!
        const user = await userModel.create({
            username,
            email,
            password,
            verified: true // Mark as verified immediately
        });

        const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; text-align: center; border: 1px solid #eee; border-radius: 12px; margin-top: 50px;">
            <h1 style="color: #6200ee;">Verification Successful</h1>
            <p>Welcome, <strong>${user.username}</strong>! Your account has been successfully initialized in the CosmicX environment.</p>
            <div style="margin-top: 30px;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" 
                   style="background-color: #6200ee; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                   PROCEED TO LOGIN
                </a>
            </div>
            <p style="margin-top: 40px; font-size: 0.8em; color: #888;">&copy; 2026 COSMICX AI</p>
        </div>
        `;

        res.send(html);

    } catch (error) {
        console.error("Verification Error:", error.message);
        res.status(400).send(`
            <div style="font-family: sans-serif; padding: 40px; text-align: center;">
                <h1 style="color: #f44336;">Activation Failed</h1>
                <p>${error.name === "TokenExpiredError" ? "The verification link has expired. Please sign up again." : "Invalid or corrupted verification link."}</p>
                <a href="http://localhost:5173/register" style="color: #6200ee;">Return to Signup</a>
            </div>
        `);
    }
}


export async function resendVerification(req, res) {
    const { email: rawEmail } = req.body;
    const email = rawEmail?.trim().toLowerCase();

    try {
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found with this email",
                success: false
            });
        }

        if (user.verified) {
            return res.status(400).json({
                message: "This account is already verified",
                success: false
            });
        }

        const emailVerificationToken = jwt.sign({
            email: user.email,
        }, process.env.JWT_SECRET, { expiresIn: '1h' });

        const backendUrl = process.env.NODE_ENV === "DEVELOPMENT" ? "http://localhost:3000" : "https://perplexity-iwx0.onrender.com";
        const verificationUrl = `${backendUrl}/api/auth/verify-email?token=${encodeURIComponent(emailVerificationToken)}`;

        // Log the link for developer convenience
        console.log("\n------------------------------------------------");
        console.log("🚀 DEV RESEND LINK (Copy/Paste to Browser):");
        console.log(verificationUrl);
        console.log("------------------------------------------------\n");

        const emailSent = await sendEmail({
            to: email,
            subject: "Re-Verify your COSMICX AI Account",
            html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                <h1 style="color: #6200ee; text-align: center;">COSMICX AI</h1>
                <p>Hi <strong>${user.username}</strong>,</p>
                <p>You requested a new verification link for your CosmicX AI account.</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationUrl}" 
                       style="background-color: #6200ee; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
                        VERIFY EMAIL ADDRESS
                    </a>
                </div>
                <p style="font-size: 0.8em; color: #666;">This link will expire in 1 hour. If you did not request this, you can safely ignore this email.</p>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="text-align: center; font-size: 0.7em; color: #999;">&copy; 2026 COSMICX AI. Engineered for Precision.</p>
            </div>
            `
        });

        res.status(200).json({
            message: "A new verification link has been transmitted. Please check your inbox.",
            success: true
        });

    } catch (error) {
        console.error("Resend Verification Error:", error.message);
        res.status(404).json({
            message: "In the new strict security flow, accounts are only created after verification. Please sign up again to receive a fresh verification link.",
            success: false,
            err: "User not found in database (Strict Deferred Flow)"
        });
    }
}