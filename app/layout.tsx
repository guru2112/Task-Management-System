import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Task Management System — Role-Based Access & Secure File Submissions",
  description: "Assign tasks, track progress, and collect secure file submissions. Next.js + MongoDB with files embedded directly in each task, Google sign‑in, and JWT-based security.",
  keywords: ["task management", "role-based access", "file submissions", "next.js", "mongodb", "embedded files", "jwt auth"],
  authors: [{ name: "Task Management System Team" }],
  openGraph: {
    title: "Task Management System — Role-Based Access & Secure File Submissions",
    description: "Assign tasks, track progress, and collect secure file submissions. Next.js + MongoDB with files embedded directly in each task, Google sign‑in, and JWT-based security.",
    type: "website",
    locale: "en_US",
    siteName: "Task Management System"
  },
  twitter: {
    card: "summary_large_image",
    title: "Task Management System — Role-Based Access & Secure File Submissions",
    description: "Assign tasks, track progress, and collect secure file submissions. Next.js + MongoDB with files embedded directly in each task, Google sign‑in, and JWT-based security."
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
