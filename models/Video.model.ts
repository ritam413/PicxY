import { timeStamp } from "console";
import mongoose , {Schema,models , model} from "mongoose";

export const VIDEO_DIMENSIONS ={
    width:1920,
    height:1080
}as const;

export interface IVIDEO{
    _id?:mongoose.Types.ObjectId
    url : string;
    title : string;
    description : string;
    thumbnail : string;
    duration: number;
    controls:boolean;
    transformation :{
        height:number;
        width:number;
        quality:number;
        raw?:string
    };
    resolution: string;
}


const videoSchema = new Schema <IVIDEO>(
    {
        url:{
            type:String,
            required:true,
        },
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
        },
        thumbnail: {
            type: String,
            required: true,
        },
        duration: {
            type: Number,
            required: true,
        },
        controls: {
            type: Boolean,
            required: true,
        },
        transformation: {
            height: {
                type: Number,
                default:VIDEO_DIMENSIONS.height,
                required: true,
            },
            width: {
                type: Number,
                defualt:VIDEO_DIMENSIONS.width,
                required: true,
            },
            quality: {
                type: Number,
                required: true,
                min:1,
                max:100
            },
        },
        resolution: {
            type: String,
        }
    }
    ,
    {
        timestamps:true
    }
)

const Video = models?.Video || model<IVIDEO>("Video",videoSchema);

export default Video;