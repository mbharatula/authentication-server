import mongoose from "mongoose";
import 'dotenv/config'

const connectDB = async ()=>{
    mongoose.connection.on("connected",()=>{console.log("Databse Connected")});
    await mongoose.connect(`${process.env.MONGODB_URL}/auth`);
};

export default connectDB;