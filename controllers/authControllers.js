import jwt from 'jsonwebtoken'
import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
import 'dotenv/config';
import transporter from '../config/nodemailer.js';

export const register = async (req,res)=>{
    try{
        const {name,email,password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                status: false,
                message: "Missing Details"
            });
        }
        const isExisting = await userModel.findOne({email});
        if(isExisting){
            return res.status(409).json({
                status: false,
                message: "User Already Exists"
            });
        }
        const hashPassword = await bcrypt.hash(password,10);
        const user = new userModel({
            name,
            email,
            password: hashPassword
        });
        await user.save();

        const token = jwt.sign({id:user._id},process.env.JWT_SIGN,{expiresIn: '7d'});
        
        res.cookie('token',token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production'? "none": "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.status(201).json({
            status: true,
            message: "Registered Successfully"
        });
        const mailOptions ={
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: "Account Authenticated",
            text: "YOUR ACCOUNT AUTHENTICATED"
        }
        transporter.sendMail(mailOptions).catch(err => {
            console.error(`Failed to send registration email to ${email}:`, err);
        });
        
    } catch(error){
        console.error(error);
        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
};
export const login = async (req,res)=>{
    try{
        const {email,password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                status: false,
                message: "Missing Details"
            });
        }
        const user = await userModel.findOne({email});
        if(!user){
            return res.status(404).json({
                status: false,
                message: "User not Found"
            });
        }
        const isMatch = await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(401).json({
                status: false,
                message: "Incorrect Password"
            });
        }
        const token =  jwt.sign({id:user._id},process.env.JWT_SIGN,{expiresIn: '7d'});
            
        res.cookie('token',token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production'? "none": "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
            status: true,
            message: "Login Successful"
        });
    } catch(error){
        console.error(error);
        return res.status(500).json({
            status: false,
            message: "An internal server error occurred."
        });
    }
}
export const logout = async (req,res)=>{
    try {
        res.clearCookie('token',{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production'? "none": "strict"
        });
        return res.status(200).json({ status: true, message: "Logged out successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: false,
            message: "An internal server error occurred."
        });   
    }
}
export const sendVerifyOTP = async (req,res)=>{
    try{
        const {userId} = req.body;
        const user = await userModel.findById(userId);
        if(user.isVerified){
            return res.json({
                status: false,
                message: "Account Already Verified"
            });
        }
        const otp = String(Math.floor(Math.random()*900000 + 100000));
        user.verifyOTP = otp;
        user.verifyExpiry = Date.now()+(24*60*60*1000);
        await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Your Verification OTP",
            text: `Greetings ${user.name}, Your Verification OTP is ${otp} and is valid for 24 hours. Thank you.`
        }
        await transporter.sendMail(mailOptions);
        return res.json({
            status: true,
            message: "OTP Sent Successfully"
        });

    } catch(error){
        res.json({
            status: false,
            message: error.message
        });
    }
}
export const verifyOTP = async (req,res)=>{
    const {userId,otp} = req.body;
    if(!userId || !otp) {
        return res.json({
            status: false,
            message: "Missing Details"
        });
    }
    try{
        const user = await userModel.findById(userId);
        if(!user){
            return res.json({
                status: false,
                message: "User Not Found"
            });
        }
        if(user.verifyExpiry<Date.now()){
            return res.json({
                status: false,
                message: "OTP Expired"
            });
        }
        if(otp === "" || otp!== user.verifyOTP){
            return res.json({
                status: false,
                message: "Invalid OTP"
            });
        }
        user.isVerified= true;
        user.verifyOTP ="";
        user.verifyExpiry= 0;
        await user.save();
        return res.json({
            status: true,
            message: "Account verified"
        });
    } catch(error){
        return res.json({
            status: false,
            message: error.message
        });
    }
}
export const isLog = async (req,res)=>{
    return res.json({
        status: true
    });
}
export const sendResetOTP = async (req,res)=>{
    const {email} = req.body;
    if(!email){
        return res.json({
            status: false,
            message: "Email Required"
        });
    }
    try{
        const user = await userModel.findOne({email});
        if(!user) {
            return res.json({
                status: false,
                message: "User Not Found."
            });
        }
        const otp = String(Math.floor(Math.random()*900000 + 100000));
        user.resetOTP = otp;
        user.resetExpiry = Date.now()+(60*60*1000);
        await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Your Verification OTP",
            text: `Greetings ${user.name}, Your Password Reset OTP is ${otp} and is valid for 1 hour. Thank you.`
        }
        await transporter.sendMail(mailOptions);
        return res.json({
            status: true,
            message: "OTP Sent Successfully"
        });

    } catch(error){
        return res.json({
            status: false,
            message: error.message
        });
    }
}
export const resetOTP = async (req,res)=>{
    const {email,otp,newPass} = req.body;
    if(!email || !otp || !newPass){
        return res.json({
            status: false,
            message: "Missing Details"
        });
    }
    try{
        const user = await userModel.findOne({email});
        if(!user){
            return res.json({
                status: false,
                message: "User Not Found"
            });
        }
        if(otp === "" || otp!== user.resetOTP){
            return res.json({
                status: false,
                message: "Invalid OTP"
            });
        }
        if(user.resetExpiry<Date.now()){
            return res.json({
                status: false,
                message: "OTP Expired."
            });
        }
        const hashPass = await bcrypt.hash(newPass,10);
        user.password = hashPass;
        user.resetOTP = "";
        user.resetExpiry = 0;
        await user.save();
        return res.json({
            status: true,
            message: "Password Changed"
        });
    } catch(error){
        res.json({
            status: false,
            message: error.message
        });
    }
}
