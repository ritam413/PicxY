"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();


  const hadnleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("passwords do not match");
      return;
    }

    try {
      console.log("Registering user")
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json();
      console.log("Response i got from api : ",data)
      if (!response.ok) {
        toast.error(data.error)
        throw new Error(data.error || "Registration failed")
      }

      console.log(data)
      toast.success("Registration successful");
      router.push("/login")

    } catch (error) {
      console.log("error in register: ",error)
    }
  }


  return (
    <>
      <Toaster/>
      <div className="flex justify-center items-center h-screen">
        <div className="flex flex-col items-center border-2 rounded-lg p-10 border-white max-w-fit bg-black/40 backdrop-blur-3xl justify-between">
          <h1 className="mb-10 text-yellow-300 text-5xl ">Register Page</h1>
          <form
            onSubmit={hadnleSubmit}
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
            <input
              className="border-2 white rounded-md p-2"
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button className="bg-white text-black rounded-md p-2 mb-3" type="submit">Register</button>
          </form>
          <p>
            Already Have an Account? <a href="/login" className="hover:text-yellow-300">Login</a>
          </p>
        </div>
      </div>
    </>
  )
}

export default RegisterPage