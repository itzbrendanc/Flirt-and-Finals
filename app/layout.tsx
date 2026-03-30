import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Flirt and Fianls",
  description:
    "A verified college social and dating app for meeting new people, making friends, and finding meaningful connections."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
