import userModel from "../models/userModel.js";

export const getData = async (req,res)=>{
    try{
        const {userID} = req.body;
        const user = await userModel.findById(userID);
        if(!user){
            return res.json({
                status: false,
                message: "User Not found"
            });
        }
        return res.json({
            status: true,
            userData: {
                name: user.name,
                isVerified: user.isVerified
            }
        });

    } catch(error){
        res.json({
            status: false,
            message: error.message
        })
    }
}