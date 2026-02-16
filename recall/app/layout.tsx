import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Recall — Your Media Diary",
  description:
    "Log everything you consume. Books, films, TV, podcasts, music, and more. Search your history instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-warm-bg text-warm-text font-sans">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#22223a",
              border: "1px solid #33334d",
              color: "#e8e0d0",
            },
          }}
        />
      </body>
    </html>
  );
}
