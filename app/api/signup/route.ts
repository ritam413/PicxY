
import { connectDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { User } from "@/models/User.model";

export async function GET() {
  return NextResponse.json({ message: "API working!" });
}

export async function POST(request: Request) {
    try {
        // const { email, password } = await request.json();

        // if (!email || !password) {
        //     return NextResponse.json({ error: "Missing Credentials" }, { status: 400 })
        // }

        // // const atIndex = email.indexOf("@");
        // // const domain = email.indexOf(".");

        // // if(
        // //     atIndex <= 0 ||
        // //     atIndex === email.length - 1 ||
        // //     domain === email.length - 1  ||
        // //     domain <= atIndex + 1
        // // ){
        // //     return NextResponse.json({error:"Invalid Email"},{status:400})
        // // }

        // // if(password.length < 6){
        // //     return NextResponse.json({error:"Password must be at least 6 characters"},{status:400})
        // // }

        // await connectDB();

        // const existingUser = await User.findOne({ email })

        // if (existingUser) {
        //     return NextResponse.json(
        //         { error: "User already exists", data: existingUser },
        //         { status: 400 },

        //     )
        // }

        // const user = await User.create({
        //     email,
        //     password
        // })

        // if (!user) {
        //     return NextResponse.json({ error: "User not created" }, { status: 400 })
        // }

        // console.log("User Created Succesfully ", user)

        // return NextResponse.json(
        //     {  user }, // your response body
        //     { status: 201, statusText: "User Registered Successfully" } // options
        // );

        return NextResponse.json({ message: "API working!" });
    } catch {
        console.error("Error in api/register/route.ts")
        return NextResponse.json({ error: "Internal Server Error in api/routes/route.ts" }, { status: 500 })
    }
}