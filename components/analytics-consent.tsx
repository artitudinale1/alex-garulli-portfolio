"use client";

import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import { useId, useSyncExternalStore } from "react";
import {
  analyticsBeforeSend,
  getAnalyticsPreference,
  setAnalyticsPreference,
  subscribeToAnalyticsPreference,
} from "@/lib/analytics-consent";
import type { SiteLocale } from "@/lib/i18n/locales";

const copy = {
  en: {
    settings: "Analytics preferences",
    policy: "Privacy & Cookies",
    description: "Allow Vercel Analytics to measure visits to this site?",
    accept: "Accept",
    reject: "Reject",
    accepted: "Analytics is on.",
    rejected: "Analytics is off.",
  },
  it: {
    settings: "Preferenze di analisi",
    policy: "Privacy e cookie",
    description: "Vuoi consentire a Vercel Analytics di misurare le visite a questo sito?",
    accept: "Accetta",
    reject: "Rifiuta",
    accepted: "L’analisi delle visite è attiva.",
    rejected: "L’analisi delle visite è disattivata.",
  },
  ja: {
    settings: "アクセス解析の設定",
    policy: "プライバシーとCookie",
    description: "Vercel Analytics によるこのサイトのアクセス解析を許可しますか？",
    accept: "許可する",
    reject: "拒否する",
    accepted: "アクセス解析は有効です。",
    rejected: "アクセス解析は無効です。",
  },
} satisfies Record<SiteLocale, Record<string, string>>;

function serverPreference(): undefined {
  return undefined;
}

export function AnalyticsConsent({ locale }: { locale: SiteLocale }) {
  const labels = copy[locale];
  const preference = useSyncExternalStore(subscribeToAnalyticsPreference, getAnalyticsPreference, serverPreference);
  const descriptionId = useId();

  return (
    <footer className="privacy-footer">
      <Link href="/privacy" hrefLang="en">{labels.policy}</Link>
      <details className="privacy-preferences">
        <summary>{labels.settings}</summary>
        <p id={descriptionId}>{labels.description}</p>
        <div className="privacy-choices" role="group" aria-describedby={descriptionId} aria-label={labels.settings}>
          <button type="button" onClick={() => setAnalyticsPreference("accepted")}>{labels.accept}</button>
          <button type="button" onClick={() => setAnalyticsPreference("rejected")}>{labels.reject}</button>
        </div>
        <p role="status">
          {preference === "accepted" ? labels.accepted : labels.rejected}
        </p>
      </details>
      {preference === "accepted" ? <Analytics beforeSend={analyticsBeforeSend} /> : null}
    </footer>
  );
}
