import {Router} from "express";
import {getMe, register,verifyEmail,login,logout, resendVerification} from "../controllers/auth.controller.js";
import {loginValidator, registerValidator} from "../validators/auth.validator.js";
import { authUser } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register",registerValidator,register);


authRouter.post("/login",loginValidator,login)

authRouter.post("/logout",logout)


authRouter.get('/get-me',authUser,getMe)


authRouter.get('/verify-email',verifyEmail) 
authRouter.post('/resend-verification', resendVerification) 

export default authRouter;          