import { ThemeProvider } from "@/components/theme-provider"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "Registro de Emprendedores - Venezuela",
  description: "Sistema oficial de registro para emprendedores venezolanos",
  generator: "v0.app",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={<div>Loading...</div>}>
            <div className="min-h-screen bg-background">
              <div className="fixed bottom-4 right-4 z-[100]">
                <ThemeToggle />
              </div>
              {children}
            </div>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  )
}
