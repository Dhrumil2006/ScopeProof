import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { PageTransition } from "@/components/PageTransition";
import { ScopeProvider } from "@/components/ScopeProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScopeProof — Know what was said. Ask about the rest.",
  description:
    "Turn a client's messy project request into a quote-verified, editable brief with ranked clarification questions.",
};

const themeInitScript = `(function(){try{if(localStorage.getItem('scopeproof-theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col text-base antialiased selection:bg-[#0F766E]/20 selection:text-[#16324F] dark:selection:text-white">
        <ScopeProvider>
          <Navbar />
          <PageTransition>{children}</PageTransition>
          <footer className="mt-14 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/80 py-6 text-sm text-[var(--text-secondary)]">
            <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <span className="font-semibold text-[#16324F] dark:text-slate-200">
                ScopeProof — Know what was said. Ask about the rest.
              </span>
              <span>
                Live checks use Google AI (not logged). Tab progress is
                kept temporarily in browser <code>sessionStorage</code>.
              </span>
            </div>
          </footer>
        </ScopeProvider>
      </body>
    </html>
  );
}
