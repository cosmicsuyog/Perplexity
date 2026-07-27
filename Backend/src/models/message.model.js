import mongoose from 'mongoose'


const mongooseSchema = new mongoose.Schema(
    {
        chat:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Chat",
            required:true,
        },
        content :{
            type:String,
            required:false,
            default:"",
        },
        role:{
            type:String,
            enum:['user','ai'],
            required:true,
        }
    },
    {timestamps:true}
)
;
const messageModel = mongoose.model("Message",mongooseSchema);
export default messageModel;