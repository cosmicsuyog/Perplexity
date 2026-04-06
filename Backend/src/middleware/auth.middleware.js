import jwt from "jsonwebtoken";
import redis from "../services/redis.service.js";


export async function authUser(req,res,next){
    const token = req.cookies.token;

    if(!token){
        return res.status(401).json({
            message:"Unauthorized",
            success:false,
            err:"No token Provided"
        })
    }

    try {
        if (redis.isReady) {
            const isTokenBlacklisted = await redis.get(token);
            if(isTokenBlacklisted){
                return res.status(401).json({
                    message:"Unauthorized",
                    success:false,
                    err:"Token is blacklisted"
                })
            }
        }
    } catch(redisErr) {
        console.log("Redis check skipped:", redisErr.message);
    }

    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        req.user = decoded;

        next();
    } catch (error) {
        console.log("Auth Error:", error.message);
        res.status(401).json({
            message: "Invalid or expired token",
            success: false,
            err: "Invalid token"
        })
    }
}