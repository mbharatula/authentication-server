import express from "express";
import { getData } from "../controllers/userControllers.js";
import userAuth from "../Middlewares/userAuth.js";

const UserRouter = express.Router();

UserRouter.get('/getdata',userAuth,getData);
export default UserRouter;