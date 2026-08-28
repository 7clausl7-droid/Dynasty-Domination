import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dynasty Tool",
  description:
    "Kostenloses Dynasty-Fantasy-Football-Tool: Liga-Übersicht, Trade Calculator und Strategieplanung auf Basis deiner Sleeper-Liga.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="min-h-screen antialiased">
        <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-10 sm:px-6">
          <header className="mb-10">
            <a href="/" className="text-lg font-semibold tracking-tight text-slate-100">
              Dynasty Tool
            </a>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="mt-16 border-t border-slate-800 pt-6 text-sm text-slate-500">
            Inoffizielles Tool, nicht mit Sleeper verbunden oder von Sleeper autorisiert.
          </footer>
        </div>
      </body>
    </html>
  );
}
