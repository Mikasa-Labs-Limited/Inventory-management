import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mikasa Inventory",
  description: "Inventory management by Mikasa Labs",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
