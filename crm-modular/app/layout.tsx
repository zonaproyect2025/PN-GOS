import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar"; // Importar

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CRM Modular",
  description: "Sistema de gestión para gimnasios",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <Navbar /> {/* Agregar aquí */}
        {children}
      </body>
    </html>
  );
}