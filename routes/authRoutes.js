import express from "express";
import { isLog, login, logout, register, resetOTP, sendResetOTP, sendVerifyOTP, verifyOTP } from "../controllers/authControllers.js";
import userAuth from "../Middlewares/userAuth.js";
const authRoute = express.Router();

authRoute.post('/register',register);
authRoute.post('/login',login);
authRoute.post('/logout',logout);
authRoute.post('/send-verifyotp',userAuth,sendVerifyOTP);
authRoute.post('/verifyotp',userAuth,verifyOTP);
authRoute.post('/is-auth',userAuth,isLog);
authRoute.post('/send-resetotp',sendResetOTP);
authRoute.post('/resetotp',resetOTP);

export default authRoute;