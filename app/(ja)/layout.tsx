import type { Metadata } from "next";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { documentClassName } from "@/components/document";
import { localeChoices } from "@/lib/i18n/locales";
import { canonicalUrl, localeMetadata } from "@/lib/seo";
import "../globals.css";

export const metadata: Metadata = localeMetadata("ja");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={documentClassName("ja")}>
      <head>
        <link rel="canonical" href={canonicalUrl("ja")} />
        <meta property="og:url" content={canonicalUrl("ja")} />
        {localeChoices.map((choice) => (
          <link key={choice.locale} rel="alternate" hrefLang={choice.htmlLang} href={canonicalUrl(choice.locale)} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={canonicalUrl("en")} />
      </head>
      <body>
        {children}
        <AnalyticsConsent locale="ja" />
      </body>
    </html>
  );
}
