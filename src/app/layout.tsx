import type { Metadata } from "next";
import { Syne, Epilogue } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const epilogue = Epilogue({
  variable: "--font-epilogue",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "DSN Clínica Dental · Sistema",
  description: "Sistema de gestión para clínica dental DSN",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${syne.variable} ${epilogue.variable} h-full antialiased`}
    >
      <body className="font-epilogue bg-[#F0F4F8] text-[#1A2332] min-h-screen flex flex-col selection:bg-[#1A6FD4] selection:text-white">
        {children}
      </body>
    </html>
  );
}
