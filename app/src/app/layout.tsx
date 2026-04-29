import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "City Help Service",
  description: "Cross-language volunteer assistance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#f4f7fb] text-[#111827] antialiased">
        {children}
      </body>
    </html>
  );
}
