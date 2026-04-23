import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/db";
import Video, { IVIDEO } from "@/models/Video.model";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function  GET(){
    try {
        await connectDB()
        const videoes = await Video.find({}).sort({createdAt:-1}).lean()

        if(!videoes || videoes.length === 0){
            return NextResponse.json([],{status:200})
        }

        return NextResponse.json(videoes)
        

    } catch (error) {
        return NextResponse.json(
            {
                error:"Failed to fetch Vidoes",
                message: error
            },
            {
                status:500,
                
            })
    }
}

export async function POST(request:NextRequest){
    try {
        //get serversession is a nextjs function which checks fi the user is authenticated by usuing authOptions as parameter  
        
        // const session = await getServerSession(authOptions)

        // if(!session){
        //     return NextResponse.json({error:"Unauthorized"},{status:401})
        // }

        await connectDB()

        const body:IVIDEO = await request.json()
        if(
            !body.title ||
            !body.description ||  
            !body.url||
            !body.thumbnail
        ){
            return NextResponse.json({error:"Missing Required fileds"},{status:400})
        }

        const videoData = {
            ...body,
            controls : body?.controls ?? true,
            transformation:{
                height:1920,
                width:1080,
                quality:body.transformation?.quality ?? 100,
                raw: body.transformation?.raw ?? ""
            }
        }
        const newVideo = await Video.create(videoData)

        return NextResponse.json(newVideo,{status:201})
    } catch (error) {
        return NextResponse.json(
            {error:"Failed to create Vidoes",message: error},
            {status:500})
    }
}

//! will Create some more tranformtion to use Other featur like magic rertough , remove backgroungg 
//* i just need to supply them in transfromtaion and not in urlendpont that is constant
