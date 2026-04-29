import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/app/providers";        // ✅ use this
import { cn } from "@/lib/utils";

import { Playfair_Display, Lora } from 'next/font/google';
const playfair = Playfair_Display({
subsets: ['latin'],
variable: '--font-playfair',
weight: ['400', '500', '600', '700', '800', '900'],
});
const lora = Lora({
subsets: ['latin'],
variable: '--font-lora',
weight: ['400', '500', '600', '700'],
});
export const metadata: Metadata = {
title: 'PicxY - Sign In',
description: 'Tactical Imaging Portal',
};

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });


export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en"  className={cn("font-sans", inter.variable)}>
      <body  className={` dark ${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${lora.variable} antialiased`}>
        <Providers>                             
          {children}
        </Providers>
      </body>
    </html>
  );
}