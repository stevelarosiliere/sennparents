import type { Metadata } from "next";
import { figtree } from "../fonts";
import ConvexClientProvider from "../../components/ConvexClientProvider";
import { LangProvider } from "../../lib/i18n";
import "../globals.css";
import SiteJsonLd from "../../components/seo/SiteJsonLd";

export const metadata: Metadata = {
  metadataBase: new URL("https://sennparents.com"),
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  alternates: { canonical: "./" },
  openGraph: { images: ["/og-image.png"] },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
};

export default function SpanishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={figtree.variable}>
      <body>
        <SiteJsonLd lang="es" />
        <ConvexClientProvider>
          <LangProvider lang="es">{children}</LangProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
