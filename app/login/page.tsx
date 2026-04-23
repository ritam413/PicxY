"use client";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import toast,{ Toaster } from "react-hot-toast";
import React, { useState } from "react";

function LoginPage() {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
        })
        if (result?.error) {
            toast.error(result.error)
            console.log()
        } else {
            toast.success("Login successful");
            router.push("/")
        }
    }

    return (
        <>
            <div><Toaster/></div>
            <div className="flex justify-center items-center h-screen">
                <div className="flex flex-col items-center border-2 rounded-lg p-10 border-white max-w-fit bg-black/40 backdrop-blur-3xl justify-between">
                    <h1 className=" mb-10 text-yellow-300 text-5xl  "
                        style={{ fontFamily: "monospace"}}
                    >LogIn Page</h1>
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-3  backdrop-blur-3xl " >
                        <input
                            className="border-2 white rounded-md p-2 px-10"
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input
                            className="border-2 white rounded-md p-2"
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button className="bg-white text-black rounded-md p-2 mb-3 mt-2" type="submit">Log in</button>
                    </form>
                    <div>
                       <button 
                        onClick={() => signIn("google")}
                        className="btn border-2  rounded-md hover:bg-white hover:text-black  border-yellow-200 px-10 py-1 btn-soft btn-secondary "
                        >
                         Sign with Google
                        </button>
                    </div>
                    <p>
                        Don`t Have an Account? <a href="/register" className="hover:text-yellow-300">Register</a>
                    </p>
                </div>
            </div>
        </>
    )
}

export default LoginPage