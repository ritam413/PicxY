import mongoose , {Schema,models , model} from "mongoose";
import bcrypt from "bcryptjs";


export interface IUser{
    email:string,
    username:string,
    password:string,
    profileImgae:string,
    _id?:mongoose.Types.ObjectId;
    createdAt?:Date;
    updatedAt?:Date;
}

const UserSchema = new Schema <IUser>(
    {
        email:{
            type:String,
            required:true,
            unique:true},

        username:{
            type:String,required:true
        },
        password:{
            type:String
        },
        profileImgae:{type:String,required:true},
    },
    {
        timestamps:true,
    }
)

UserSchema.pre("save",async function (next){
    if(this.isModified("password")){
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password,salt);
    }
    next();
})

export const User = models?.User || model<IUser>("User",UserSchema);

