import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "MADANG — Simulasi Pesan Makanan",
  description: "Coba jelajahi menu Dapur Mba Yuna dan selesaikan simulasi MADANG tanpa pesanan atau pembayaran nyata.",
  icons: {
    icon: "/logo-madang.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
