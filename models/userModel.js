import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true},
    password: {type: String, required: true},
    verifyOTP: {type:String, default: ""},
    verifyExpiry: {type: Number, default: 0},
    isVerified: {type: Boolean, default: false},
    resetOTP: {type: String, default: ""},
    resetExpiry: {type: Number, default: 0}
});

const userModel = mongoose.models.user || mongoose.model('user',userSchema);

export default userModel;