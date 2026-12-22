import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ThemeProvider } from "@/components/theme-provider"
import { CartProvider } from "@/contexts/cart-context"
import { CartDrawer } from "@/components/cart-drawer"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/contexts/auth-context"
import { LanguageProvider } from "@/contexts/language-context"
import { LanguageSync } from "@/components/language-sync"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "brian-blog",
  description: "Una aplicación para practicar la filosofía estoica",
  keywords: ["estoicismo", "filosofía", "meditación", "desarrollo personal"],
  authors: [{ name: "brian-blog" }],
  icons: {
    icon: "/uroboro.png",
    shortcut: "/uroboro.png",
    apple: "/uroboro.png",
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider>
          <LanguageProvider>
            <LanguageSync />
            <AuthProvider>
              <CartProvider>
                <div className="min-h-screen flex flex-col">
                  <Navbar />
                  <main className="flex-1">
                    {children}
                  </main>
                  <Footer />
                </div>
                <CartDrawer />
                <Toaster position="bottom-left" richColors />
              </CartProvider>
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}