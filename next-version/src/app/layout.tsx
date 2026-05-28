import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chimney AI // Neural Interface",
  description: "Talk to Chimney, the sassiest AI assistant that remembers your every word.",
  openGraph: {
    title: "Chimney AI",
    description: "The sassiest, flirty AI assistant powered by Gemini Live. Pure vibe, no filters.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased overflow-x-hidden selection:bg-fuchsia-500/30">
        {children}
      </body>
    </html>
  );
}
