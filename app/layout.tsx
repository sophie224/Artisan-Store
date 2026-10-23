import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import CartDrawer from "@/app/components/cart-drawer";
import { CartProvider } from "@/app/components/cart-provider";
import Footer from "@/app/components/footer";
import Header from "@/app/components/header";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Artisan store",
    template: "%s | Artisan store",
  },
  description: "Handmade goods from small workshops.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body>
        <CartProvider>
          <div className="flex min-h-screen flex-col bg-background selection:bg-accent selection:text-cream">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
