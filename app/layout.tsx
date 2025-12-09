import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import BotonWhatsApp from "@/components/BotonWhatsapp";

// 1. IMPORTAMOS EL PROVEEDOR DEL CARRITO
import { CartProvider } from "@/context/CartContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Kaun Sushi - Delivery y Local",
  description: "El mejor sushi de la zona. Delivery y retiro en local.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* 2. ENVOLVEMOS TODO CON EL CARTPROVIDER */}
        <CartProvider>
          <Navbar />

          <main>
            {children}
          </main>
          
          <Footer />

          <BotonWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}