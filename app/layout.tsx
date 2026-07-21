import type { Metadata } from "next";
import { Anton, JetBrains_Mono } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Felipe Denza — Estudiante avanzado de Ingeniería en Sistemas de Información",
  description:
    "Portfolio de Felipe Denza, estudiante avanzado de Ingeniería en Sistemas de Información enfocado en backend Java.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${anton.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-void text-ink font-mono">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
