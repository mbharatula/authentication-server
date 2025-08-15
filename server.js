import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/MongoDB.js';
import authRoute from './routes/authRoutes.js';
import UserRouter from './routes/userRoutes.js';


const PORT = process.env.PORT;
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({credentials: true}));
try{
    connectDB();

} catch(error){
    console.log(error.message);
}


app.get('/',(req,res)=>{
    res.send("API WORKING.");
});
app.use('/api/auth',authRoute);
app.use('/api/user',UserRouter);
app.listen(PORT,()=>{console.log(`Server running on Port ${PORT}`)})