import jwt from 'jsonwebtoken';
import 'dotenv/config';

const userAuth = async (req,res,next)=>{
    const {token} = req.cookies;
    if(!token){
        return res.json({
            status: false,
            message: "Authorization Failed, Please Login to your Account"
        });
    }
    try{
        const decode = jwt.verify(token,process.env.JWT_SIGN);
        if(decode.id){
            req.body.userId = decode.id;
        } else{
            return res.json({
                status: false,
                message: "Authorization Failed, Please Login to your Account"
            });
        }
        next();

    }  catch(error){
        res.json({
            status: false,
            message: error.message
        })
    }
}

export default userAuth;