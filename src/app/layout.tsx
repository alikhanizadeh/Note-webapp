import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Vazirmatn } from "next/font/google";
import "./globals.css";
import PWARegister from "@/components/notes/PWARegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic"],
});

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "Notes.",
  description:
    "A modern, beautiful notes application for organizing your bookmarks and knowledge.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Notes",
  },
  icons: {
    icon: [
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-192x192.png",
  },
};

/** Applies the user's saved theme/language/text-size before first paint to avoid flashes. */
const settingsBootstrap = `(function(){try{var s=JSON.parse(localStorage.getItem('notes-app-settings')||'{}');var d=document.documentElement;if(s.theme==='light'){d.classList.remove('dark');}else{d.classList.add('dark');}var sizes=['small','medium','large'];sizes.forEach(function(x){d.classList.remove('size-'+x)});if(sizes.indexOf(s.textSize)>-1){d.classList.add('size-'+s.textSize);}if(s.language==='fa'){d.lang='fa';d.dir='rtl';}else{d.lang='en';d.dir='ltr';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <script dangerouslySetInnerHTML={{ __html: settingsBootstrap }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${vazirmatn.variable} font-sans antialiased bg-background text-foreground`}
      >
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
